<?php

namespace App\Http\Controllers;

use App\Models\Order;
use App\Services\MidtransService;
use App\Services\OrderService;
use App\Services\WhatsappService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Symfony\Component\HttpFoundation\Response;

class CheckoutController extends Controller
{
    public function store(
        Request $request,
        OrderService $orderService,
        MidtransService $midtrans,
        WhatsappService $whatsapp,
    ): Response|RedirectResponse {
        $validated = $request->validate([
            'product_id' => ['required', 'integer', 'exists:products,id'],
            'game_user_id' => ['required', 'string', 'max:60'],
            'game_server_id' => ['nullable', 'string', 'max:40'],
            'game_nickname' => ['nullable', 'string', 'max:80'],
            'whatsapp_number' => ['required', 'string', 'min:9', 'max:20'],
            'payment_method' => ['required', 'string', 'max:30'],
            'promo_code' => ['nullable', 'string', 'max:30'],
        ]);

        $order = $orderService->createOrder($validated);
        $order->load(['game', 'product']);

        $payment = $midtrans->createTransaction($order);

        $order->update([
            'payment_reference' => $payment['token'] ?? null,
            'payment_url' => $payment['redirect_url'] ?? null,
        ]);

        $whatsapp->send(
            $order->whatsapp_number,
            "Pesanan *{$order->invoice_number}* berhasil dibuat!\n"
            ."Produk: {$order->game->name} - {$order->product->name}\n"
            .'Total: Rp '.number_format($order->total_amount, 0, ',', '.')."\n"
            ."Lacak status di: {$payment['redirect_url']}"
        );

        if ($payment['sandbox_simulated']) {
            return redirect()
                ->route('orders.track', ['invoice' => $order->invoice_number])
                ->with('success', 'Pesanan dibuat dalam mode simulasi lokal. Klik tombol simulasi bayar untuk mengetes pengiriman.');
        }

        return Inertia::location($payment['redirect_url']);
    }

    public function simulateSandboxPay(Order $order, OrderService $orderService): RedirectResponse
    {
        abort_unless(app()->environment('local'), 404);

        $orderService->markPaid($order, 'SANDBOX-'.now()->timestamp);

        return redirect()
            ->route('orders.track', ['invoice' => $order->invoice_number])
            ->with('success', 'Pembayaran simulasi berhasil! Antrean pengiriman sedang diproses.');
    }
}