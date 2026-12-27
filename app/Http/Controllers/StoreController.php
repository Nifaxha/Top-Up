<?php

namespace App\Http\Controllers;

use App\Models\Game;
use App\Models\Order;
use App\Models\Testimonial;
use App\Services\OrderService;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class StoreController extends Controller
{
    public function home(Request $request): Response
    {
        $search = trim((string) $request->query('q', ''));

        $games = Game::where('is_active', true)
            ->when($search !== '', fn ($q) => $q->whereRaw('LOWER(name) LIKE ?', ['%'.mb_strtolower($search).'%']))
            ->orderByDesc('is_popular')
            ->orderBy('name')
            ->get();

        $testimonials = Testimonial::with('order.game')
            ->where('is_published', true)
            ->latest()
            ->take(6)
            ->get();

        return Inertia::render('Home', [
            'games' => $games,
            'testimonials' => $testimonials,
            'filters' => ['q' => $search],
            'promos' => \App\Models\Promo::where('is_active', true)
            ->latest()
            ->take(6)
            ->get(['id', 'code', 'discount_type', 'discount_value', 'max_discount', 'min_purchase']),
        ]);
    }

    public function game(Game $game, OrderService $orderService): Response
    {
        abort_unless($game->is_active, 404);

        $game->load([
            'products' => fn ($q) => $q->where('is_active', true)->orderBy('selling_price'),
        ]);

        return Inertia::render('GameDetail', [
            'game' => $game,
            'paymentMethods' => $orderService->paymentMethods(),
        ]);
    }

    public function track(Request $request): Response
    {
        $invoice = strtoupper(trim((string) $request->query('invoice', '')));
        $order = null;

        if ($invoice !== '') {
            $order = Order::with(['game', 'product'])
                ->where('invoice_number', $invoice)
                ->first();
        }

        return Inertia::render('TrackOrder', [
            'invoice' => $invoice,
            'order' => $order,
            'canSimulatePay' => app()->environment('local')
                && $order !== null
                && $order->payment_status === 'pending',
        ]);
    }

    public function info(string $page): Response
    {
        $pages = [
            'bantuan' => [
                'title' => 'Pusat Bantuan',
                'subtitle' => 'Panduan cepat top up dan penanganan transaksi di HarisPoP.',
                'sections' => [
                    [
                        'heading' => 'Berapa lama pesanan diproses?',
                        'body' => 'Setelah pembayaran terkonfirmasi otomatis, sistem memproses pengiriman dalam hitungan detik hingga maksimal 10 menit saat antrean padat.',
                    ],
                    [
                        'heading' => 'Bagaimana cara melacak status transaksi?',
                        'body' => 'Buka menu Cek Transaksi lalu masukkan nomor invoice (contoh: INV-20261223-XXXXXX) yang muncul setelah checkout.',
                    ],
                    [
                        'heading' => 'Salah memasukkan User ID atau Server ID?',
                        'body' => 'Pesanan yang sudah berhasil terkirim ke ID yang dimasukkan pembeli tidak dapat ditarik kembali. Selalu cek nickname sebelum membayar.',
                    ],
                ],
            ],
            'syarat' => [
                'title' => 'Syarat & Ketentuan',
                'subtitle' => 'Ketentuan penggunaan layanan HarisPoP.',
                'sections' => [
                    [
                        'heading' => 'Akurasi Data Pembeli',
                        'body' => 'Pembeli bertanggung jawab penuh atas kebenaran User ID, Server ID, nomor WhatsApp, dan pilihan nominal sebelum menyelesaikan pembayaran.',
                    ],
                    [
                        'heading' => 'Perubahan Harga',
                        'body' => 'Harga akhir yang berlaku adalah harga yang dihitung ulang oleh server saat pesanan dibuat dan tertera pada invoice.',
                    ],
                ],
            ],
            'privasi' => [
                'title' => 'Kebijakan Privasi',
                'subtitle' => 'Cara kami menjaga data transaksi Anda.',
                'sections' => [
                    [
                        'heading' => 'Data yang Dikumpulkan',
                        'body' => 'Kami hanya menyimpan data yang diperlukan untuk memproses pesanan: User ID/Server game, nomor WhatsApp untuk notifikasi transaksi, serta riwayat pembayaran.',
                    ],
                    [
                        'heading' => 'Penggunaan Data',
                        'body' => 'Data tidak dijual ke pihak ketiga dan hanya dikirimkan ke penyedia pembayaran serta supplier resmi untuk menyelesaikan top up Anda.',
                    ],
                ],
            ],
            'refund' => [
                'title' => 'Kebijakan Refund',
                'subtitle' => 'Ketentuan pengembalian dana untuk pesanan terkendala.',
                'sections' => [
                    [
                        'heading' => 'Kondisi yang Dapat Di-refund',
                        'body' => 'Pengembalian dana berlaku apabila pembayaran telah lunas tetapi pengiriman dinyatakan gagal permanen oleh supplier setelah dilakukan pemeriksaan oleh admin.',
                    ],
                    [
                        'heading' => 'Estimasi Pengembalian',
                        'body' => 'Proses refund manual dilakukan dalam 1–3 hari kerja setelah nomor invoice dan bukti pembayaran diverifikasi.',
                    ],
                ],
            ],
        ];

        abort_unless(isset($pages[$page]), 404);

        return Inertia::render('InfoPage', [
            'page' => $pages[$page],
        ]);
    }
}