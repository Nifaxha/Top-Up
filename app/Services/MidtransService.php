<?php

namespace App\Services;

use App\Models\Order;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

class MidtransService
{
    public function createTransaction(Order $order): array
    {
        $serverKey = (string) config('services.midtrans.server_key');
        $isProduction = (bool) config('services.midtrans.is_production');

        // Fallback aman saat masih memakai placeholder di mode lokal
        if (! $isProduction && ($serverKey === '' || str_contains($serverKey, 'XXXXXXXX'))) {
            return [
                'token' => null,
                'redirect_url' => route('orders.track', ['invoice' => $order->invoice_number]),
                'sandbox_simulated' => true,
            ];
        }

        $baseUrl = $isProduction
            ? 'https://app.midtrans.com/snap/v1/transactions'
            : 'https://app.sandbox.midtrans.com/snap/v1/transactions';

        $items = [
            [
                'id' => (string) $order->product->sku_code,
                'price' => (int) $order->product_price,
                'quantity' => 1,
                'name' => mb_substr($order->game->name.' - '.$order->product->name, 0, 50),
            ],
        ];

        if ($order->payment_fee > 0) {
            $items[] = [
                'id' => 'FEE',
                'price' => (int) $order->payment_fee,
                'quantity' => 1,
                'name' => 'Biaya Layanan',
            ];
        }

        if ($order->discount_amount > 0) {
            $items[] = [
                'id' => 'PROMO',
                'price' => -((int) $order->discount_amount),
                'quantity' => 1,
                'name' => 'Diskon Promo',
            ];
        }

        $response = Http::withHeaders([
            'Accept' => 'application/json',
            'Content-Type' => 'application/json',
            'Authorization' => 'Basic '.base64_encode($serverKey.':'),
        ])->timeout(15)->post($baseUrl, [
            'transaction_details' => [
                'order_id' => $order->invoice_number,
                'gross_amount' => (int) $order->total_amount,
            ],
            'item_details' => $items,
            'enabled_payments' => $this->mapPaymentChannel($order->payment_method),
            'customer_details' => [
                'phone' => $order->whatsapp_number,
            ],
            'callbacks' => [
                'finish' => route('orders.track', ['invoice' => $order->invoice_number]),
            ],
        ]);

        if (! $response->successful()) {
            Log::error('Midtrans Snap error', [
                'invoice' => $order->invoice_number,
                'status' => $response->status(),
                'body' => $response->body(),
            ]);

            throw new \RuntimeException('Gagal membuat transaksi pembayaran. Silakan coba lagi.');
        }

        $json = $response->json();

        return [
            'token' => $json['token'] ?? null,
            'redirect_url' => $json['redirect_url'] ?? route('orders.track', ['invoice' => $order->invoice_number]),
            'sandbox_simulated' => false,
        ];
    }

    public function verifySignature(array $payload): bool
    {
        $serverKey = (string) config('services.midtrans.server_key');
        $orderId = (string) ($payload['order_id'] ?? '');
        $statusCode = (string) ($payload['status_code'] ?? '');
        $grossAmount = (string) ($payload['gross_amount'] ?? '');
        $signatureKey = (string) ($payload['signature_key'] ?? '');

        if ($serverKey === '' || $orderId === '' || $signatureKey === '') {
            return false;
        }

        $expected = hash('sha512', $orderId.$statusCode.$grossAmount.$serverKey);

        return hash_equals($expected, $signatureKey);
    }

    private function mapPaymentChannel(string $code): array
    {
        return match ($code) {
            'qris' => ['other_qris', 'gopay', 'shopeepay'],
            'gopay' => ['gopay'],
            'shopeepay' => ['shopeepay'],
            'bca_va' => ['bca_va'],
            'bni_va' => ['bni_va'],
            'bri_va' => ['bri_va'],
            default => ['other_qris'],
        };
    }
}