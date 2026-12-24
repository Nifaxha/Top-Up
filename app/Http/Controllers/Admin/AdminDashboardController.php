<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Jobs\ProcessTopUpJob;
use App\Models\Order;
use App\Models\Product;
use App\Services\ActivityLogger;
use Carbon\Carbon;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class AdminDashboardController extends Controller
{
    public function index(Request $request): Response
    {
        $tz = 'Asia/Jakarta';
        $range = (int) $request->query('range', 7);
        $range = in_array($range, [7, 30], true) ? $range : 7;

        $todayStartUtc = Carbon::now($tz)->startOfDay()->utc();
        $todayEndUtc = Carbon::now($tz)->endOfDay()->utc();

        $rangeStartWib = Carbon::now($tz)->subDays($range - 1)->startOfDay();
        $rangeStartUtc = $rangeStartWib->copy()->utc();

        $ordersInRange = Order::with('game:id,name')
            ->whereBetween('created_at', [$rangeStartUtc, $todayEndUtc])
            ->get(['id', 'game_id', 'total_amount', 'payment_status', 'fulfillment_status', 'created_at']);

        // Bucket per tanggal WIB agar konsisten di SQLite maupun PostgreSQL
        $buckets = [];
        for ($i = 0; $i < $range; $i++) {
            $d = $rangeStartWib->copy()->addDays($i);
            $key = $d->toDateString();
            $buckets[$key] = [
                'date' => $key,
                'label' => $d->format('d/m'),
                'transactions' => 0,
                'revenue' => 0,
            ];
        }

        foreach ($ordersInRange as $order) {
            $key = $order->created_at->copy()->timezone($tz)->toDateString();
            if (! isset($buckets[$key])) {
                continue;
            }
            $buckets[$key]['transactions']++;
            if ($order->payment_status === 'paid') {
                $buckets[$key]['revenue'] += (int) $order->total_amount;
            }
        }

        $topGames = Order::with('game:id,name')
            ->where('payment_status', 'paid')
            ->get(['id', 'game_id', 'total_amount'])
            ->groupBy('game_id')
            ->map(function ($group): array {
                $first = $group->first();

                return [
                    'game' => $first?->game?->name ?? 'Lainnya',
                    'orders' => $group->count(),
                    'revenue' => (int) $group->sum('total_amount'),
                ];
            })
            ->sortByDesc('orders')
            ->take(6)
            ->values();

        return Inertia::render('Admin/Dashboard', [
            'range' => $range,
            'stats' => [
                'transactions_today' => Order::whereBetween('created_at', [$todayStartUtc, $todayEndUtc])->count(),
                'revenue_today' => (int) Order::where('payment_status', 'paid')
                    ->whereBetween('created_at', [$todayStartUtc, $todayEndUtc])
                    ->sum('total_amount'),
                'revenue_total' => (int) Order::where('payment_status', 'paid')->sum('total_amount'),
                'pending_orders' => Order::where('payment_status', 'pending')->count(),
                'failed_orders' => Order::where('fulfillment_status', 'failed')->count(),
            ],
            'chartData' => array_values($buckets),
            'topGames' => $topGames,
        ]);
    }

    public function updateProduct(Request $request, Product $product): RedirectResponse
    {
        $data = $request->validate([
            'cost_price' => ['sometimes', 'integer', 'min:0'],
            'selling_price' => ['required', 'integer', 'min:100'],
            'is_active' => ['required', 'boolean'],
        ]);

        $before = $product->only(['cost_price', 'selling_price', 'is_active']);
        $product->update($data);

        ActivityLogger::record(
            'product.updated',
            "Produk {$product->sku_code} ({$product->name}) diperbarui.",
            $product,
            ['before' => $before, 'after' => $product->only(['cost_price', 'selling_price', 'is_active'])],
        );

        return back()->with('success', "Produk {$product->name} berhasil diperbarui.");
    }

    public function retryOrder(Order $order): RedirectResponse
    {
        if ($order->payment_status !== 'paid' || $order->fulfillment_status !== 'failed') {
            return back()->with('error', 'Hanya pesanan lunas yang gagal kirim yang dapat di-retry.');
        }

        $order->update([
            'fulfillment_status' => 'processing',
            'supplier_ref_id' => $order->invoice_number.'-R'.now()->format('His'),
            'supplier_message' => 'Mengirim ulang pesanan...',
        ]);

        $order->recordStatusHistory('Admin memicu kirim ulang (retry) pesanan.');
        ActivityLogger::record(
            'order.retried',
            "Retry pengiriman invoice {$order->invoice_number}.",
            $order,
            ['invoice' => $order->invoice_number],
        );

        ProcessTopUpJob::dispatch($order->id);

        return back()->with('success', "Pesanan {$order->invoice_number} dimasukkan ulang ke antrean.");
    }
}