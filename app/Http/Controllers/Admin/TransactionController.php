<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Order;
use App\Services\ActivityLogger;
use Carbon\Carbon;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\StreamedResponse;

class TransactionController extends Controller
{
    private const TZ = 'Asia/Jakarta';

    public function index(Request $request): Response
    {
        $filters = $this->validatedFilters($request);
        $baseQuery = $this->filteredQuery($filters);

        $summary = [
            'total_count' => (clone $baseQuery)->count(),
            'paid_count' => (clone $baseQuery)->where('payment_status', 'paid')->count(),
            'total_revenue' => (int) (clone $baseQuery)->where('payment_status', 'paid')->sum('total_amount'),
        ];

        $groupedSummary = [];
        if ($filters['group_by'] !== 'none') {
            $allForGroup = (clone $baseQuery)
                ->with('game:id,name')
                ->get(['id', 'game_id', 'payment_status', 'fulfillment_status', 'payment_method', 'total_amount']);

            $groupedSummary = $allForGroup
                ->groupBy(fn (Order $order): string => $this->groupKey($order, $filters['group_by']))
                ->map(fn ($items, string $key): array => [
                    'key' => $key,
                    'count' => $items->count(),
                    'revenue' => (int) $items->where('payment_status', 'paid')->sum('total_amount'),
                ])
                ->sortByDesc('count')
                ->values()
                ->all();
        }

        $orders = (clone $baseQuery)
            ->with(['game:id,name', 'product:id,name'])
            ->latest()
            ->paginate(20)
            ->withQueryString()
            ->through(fn (Order $order): array => [
                'id' => $order->id,
                'invoice_number' => $order->invoice_number,
                'created_at_wib' => $order->created_at->copy()->timezone(self::TZ)->format('d/m/Y H:i').' WIB',
                'game_name' => $order->game?->name ?? '-',
                'product_name' => $order->product?->name ?? '-',
                'game_user_id' => $order->game_user_id,
                'game_server_id' => $order->game_server_id ?? '-',
                'game_nickname' => $order->game_nickname ?? '-',
                // Nomor asli TIDAK dikirim di list tabel — hanya versi tersamar!
                'whatsapp_masked' => self::maskWhatsapp($order->whatsapp_number),
                'payment_method' => strtoupper($order->payment_method),
                'total_amount' => (int) $order->total_amount,
                'payment_status' => $order->payment_status,
                'fulfillment_status' => $order->fulfillment_status,
                'group_key' => $filters['group_by'] === 'none'
                    ? null
                    : $this->groupKey($order, $filters['group_by']),
            ]);

        return Inertia::render('Admin/Transactions', [
            'orders' => $orders,
            'filters' => $filters,
            'summary' => $summary,
            'groupedSummary' => $groupedSummary,
        ]);
    }

    public function show(Order $order): JsonResponse
    {
        $order->load(['game:id,name', 'product:id,name', 'statusHistories.actor:id,name,email']);

        ActivityLogger::record(
            'transaction.detail_viewed',
            "Melihat detail (WA penuh) transaksi {$order->invoice_number}.",
            $order,
            ['invoice' => $order->invoice_number],
        );

        return response()->json([
            'id' => $order->id,
            'invoice_number' => $order->invoice_number,
            'created_at_wib' => $order->created_at->copy()->timezone(self::TZ)->format('d/m/Y H:i:s').' WIB',
            'paid_at_wib' => $order->paid_at?->copy()->timezone(self::TZ)->format('d/m/Y H:i:s').' WIB',
            'game_name' => $order->game?->name ?? '-',
            'product_name' => $order->product?->name ?? '-',
            'game_user_id' => $order->game_user_id,
            'game_server_id' => $order->game_server_id ?? '-',
            'game_nickname' => $order->game_nickname ?? '-',
            'whatsapp_number' => $order->whatsapp_number,
            'payment_method' => strtoupper($order->payment_method),
            'product_price' => (int) $order->product_price,
            'payment_fee' => (int) $order->payment_fee,
            'discount_amount' => (int) $order->discount_amount,
            'total_amount' => (int) $order->total_amount,
            'payment_status' => $order->payment_status,
            'fulfillment_status' => $order->fulfillment_status,
            'supplier_sn' => $order->supplier_sn,
            'supplier_message' => $order->supplier_message,
            'status_histories' => $order->statusHistories->map(fn ($h): array => [
                'id' => $h->id,
                'payment_status' => $h->payment_status,
                'fulfillment_status' => $h->fulfillment_status,
                'note' => $h->note,
                'actor' => $h->actor?->name ?? 'Sistem',
                'created_at_wib' => $h->created_at->copy()->timezone(self::TZ)->format('d/m/Y H:i:s').' WIB',
            ]),
        ]);
    }

    public function export(Request $request): StreamedResponse
    {
        $filters = $this->validatedFilters($request);
        $query = $this->filteredQuery($filters)->with(['game:id,name', 'product:id,name'])->latest();

        ActivityLogger::record(
            'transaction.exported',
            'Ekspor CSV transaksi HarisPoP.',
            null,
            ['filters' => $filters],
        );

        $filename = 'transaksi-harispop-'.Carbon::now(self::TZ)->format('Ymd-His').'.csv';

        return response()->streamDownload(function () use ($query): void {
            $out = fopen('php://output', 'w');
            if ($out === false) {
                return;
            }

            // UTF-8 BOM agar Excel membaca karakter dengan benar
            fwrite($out, "\xEF\xBB\xBF");

            fputcsv($out, [
                'Nomor Invoice',
                'Tanggal (WIB)',
                'Game',
                'Nominal',
                'User ID',
                'Server ID',
                'Nickname',
                'WhatsApp (Disamarkan)',
                'Metode Bayar',
                'Total (Rp)',
                'Status Bayar',
                'Status Kirim',
            ]);

            $query->chunk(200, function ($rows) use ($out): void {
                foreach ($rows as $order) {
                    fputcsv($out, array_map([self::class, 'escapeCsvCell'], [
                        $order->invoice_number,
                        $order->created_at->copy()->timezone(self::TZ)->format('d/m/Y H:i').' WIB',
                        $order->game?->name ?? '-',
                        $order->product?->name ?? '-',
                        $order->game_user_id,
                        $order->game_server_id ?? '-',
                        $order->game_nickname ?? '-',
                        self::maskWhatsapp($order->whatsapp_number),
                        strtoupper($order->payment_method),
                        (string) $order->total_amount,
                        $order->payment_status,
                        $order->fulfillment_status,
                    ]));
                }
            });

            fclose($out);
        }, $filename, [
            'Content-Type' => 'text/csv; charset=UTF-8',
        ]);
    }

    /**
     * Cegah CSV formula injection (Excel / LibreOffice / Google Sheets).
     */
    public static function escapeCsvCell(mixed $value): string
    {
        $str = (string) ($value ?? '');
        $trimmed = ltrim($str);

        if ($trimmed !== '' && in_array($trimmed[0], ['=', '+', '-', '@', "\t", "\r"], true)) {
            return "'".$str;
        }

        return $str;
    }

    public static function maskWhatsapp(?string $phone): string
    {
        $digits = preg_replace('/\D+/', '', (string) $phone) ?? '';
        $len = strlen($digits);

        if ($len <= 6) {
            return str_repeat('*', max(0, $len - 2)).substr($digits, -2);
        }

        return substr($digits, 0, 5).str_repeat('*', max(3, $len - 9)).substr($digits, -4);
    }

    /**
     * @return array{q: string, date: string, date_from: string, date_to: string, group_by: string}
     */
    private function validatedFilters(Request $request): array
    {
        $data = $request->validate([
            'q' => ['nullable', 'string', 'max:100'],
            'date' => ['nullable', 'date_format:Y-m-d'],
            'date_from' => ['nullable', 'date_format:Y-m-d'],
            'date_to' => ['nullable', 'date_format:Y-m-d'],
            'group_by' => ['nullable', 'in:none,game,status,payment_method'],
        ]);

        return [
            'q' => trim((string) ($data['q'] ?? '')),
            'date' => (string) ($data['date'] ?? ''),
            'date_from' => (string) ($data['date_from'] ?? ''),
            'date_to' => (string) ($data['date_to'] ?? ''),
            'group_by' => (string) ($data['group_by'] ?? 'none'),
        ];
    }

    /**
     * @param  array{q: string, date: string, date_from: string, date_to: string, group_by: string}  $filters
     */
    private function filteredQuery(array $filters): Builder
    {
        $query = Order::query();

        if ($filters['q'] !== '') {
            $term = mb_strtolower($filters['q']);
            $digits = preg_replace('/\D+/', '', $filters['q']) ?? '';
            $waNormalized = str_starts_with($digits, '0') ? '62'.substr($digits, 1) : $digits;

            $query->where(function (Builder $sub) use ($term, $digits, $waNormalized): void {
                $sub->whereRaw('LOWER(invoice_number) LIKE ?', ["%{$term}%"])
                    ->orWhereRaw('LOWER(game_user_id) LIKE ?', ["%{$term}%"]);

                if ($digits !== '') {
                    $sub->orWhere('whatsapp_number', 'like', "%{$digits}%")
                        ->orWhere('whatsapp_number', 'like', "%{$waNormalized}%");
                }
            });
        }

        if ($filters['date'] !== '') {
            $start = Carbon::createFromFormat('Y-m-d', $filters['date'], self::TZ)->startOfDay()->utc();
            $end = Carbon::createFromFormat('Y-m-d', $filters['date'], self::TZ)->endOfDay()->utc();
            $query->whereBetween('created_at', [$start, $end]);
        } else {
            if ($filters['date_from'] !== '') {
                $start = Carbon::createFromFormat('Y-m-d', $filters['date_from'], self::TZ)->startOfDay()->utc();
                $query->where('created_at', '>=', $start);
            }
            if ($filters['date_to'] !== '') {
                $end = Carbon::createFromFormat('Y-m-d', $filters['date_to'], self::TZ)->endOfDay()->utc();
                $query->where('created_at', '<=', $end);
            }
        }

        return $query;
    }

    private function groupKey(Order $order, string $groupBy): string
    {
        return match ($groupBy) {
            'game' => $order->game?->name ?? 'Lainnya',
            'status' => strtoupper($order->payment_status).' / '.strtoupper($order->fulfillment_status),
            'payment_method' => strtoupper($order->payment_method),
            default => 'Semua',
        };
    }
}