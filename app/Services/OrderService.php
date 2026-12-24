<?php

namespace App\Services;

use App\Jobs\ProcessTopUpJob;
use App\Models\Order;
use App\Models\Product;
use App\Models\Promo;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;

class OrderService
{
    public function paymentMethods(): array
    {
        return [
            ['code' => 'qris', 'label' => 'QRIS', 'fee' => 1000],
            ['code' => 'gopay', 'label' => 'GoPay', 'fee' => 1500],
            ['code' => 'shopeepay', 'label' => 'ShopeePay', 'fee' => 1500],
            ['code' => 'bca_va', 'label' => 'BCA Virtual Account', 'fee' => 4000],
            ['code' => 'bni_va', 'label' => 'BNI Virtual Account', 'fee' => 4000],
            ['code' => 'bri_va', 'label' => 'BRI Virtual Account', 'fee' => 4000],
        ];
    }

    public function findPaymentMethod(string $code): ?array
    {
        foreach ($this->paymentMethods() as $method) {
            if ($method['code'] === $code) {
                return $method;
            }
        }

        return null;
    }

    public function createOrder(array $data): Order
    {
        $method = $this->findPaymentMethod($data['payment_method']);
        if (! $method) {
            throw ValidationException::withMessages([
                'payment_method' => 'Metode pembayaran tidak tersedia.',
            ]);
        }

        return DB::transaction(function () use ($data, $method): Order {
            $product = Product::with('game')
                ->where('is_active', true)
                ->findOrFail($data['product_id']);

            if (! $product->game || ! $product->game->is_active) {
                throw ValidationException::withMessages([
                    'product_id' => 'Game sedang tidak tersedia.',
                ]);
            }

            if ($product->game->server_required && blank($data['game_server_id'] ?? null)) {
                throw ValidationException::withMessages([
                    'game_server_id' => 'Server / Zone ID wajib diisi untuk game ini.',
                ]);
            }

            $productPrice = (int) $product->selling_price;
            $paymentFee = (int) $method['fee'];
            $discountAmount = 0;
            $promoId = null;

            $promoCode = strtoupper(trim((string) ($data['promo_code'] ?? '')));
            if ($promoCode !== '') {
                $promo = Promo::where('code', $promoCode)
                    ->where('is_active', true)
                    ->lockForUpdate()
                    ->first();

                if (! $promo) {
                    throw ValidationException::withMessages([
                        'promo_code' => 'Kode promo tidak ditemukan atau tidak aktif.',
                    ]);
                }

                if ($promo->quota > 0 && $promo->used_count >= $promo->quota) {
                    throw ValidationException::withMessages([
                        'promo_code' => 'Kuota promo sudah habis.',
                    ]);
                }

                if ($productPrice < $promo->min_purchase) {
                    throw ValidationException::withMessages([
                        'promo_code' => 'Minimal pembelian untuk promo ini adalah Rp '
                            .number_format($promo->min_purchase, 0, ',', '.').'.',
                    ]);
                }

                $discountAmount = $promo->discount_type === 'percent'
                    ? (int) floor($productPrice * $promo->discount_value / 100)
                    : (int) $promo->discount_value;

                if ($promo->max_discount !== null) {
                    $discountAmount = min($discountAmount, (int) $promo->max_discount);
                }

                $discountAmount = min($discountAmount, $productPrice);
                $promoId = $promo->id;

                $promo->increment('used_count');
            }

            $totalAmount = max(0, $productPrice + $paymentFee - $discountAmount);
            $invoice = 'INV-'.now()->format('Ymd').'-'.strtoupper(Str::random(6));

            return Order::create([
                'invoice_number' => $invoice,
                'game_id' => $product->game_id,
                'product_id' => $product->id,
                'promo_id' => $promoId,
                'game_user_id' => trim($data['game_user_id']),
                'game_server_id' => filled($data['game_server_id'] ?? null) ? trim($data['game_server_id']) : null,
                'game_nickname' => filled($data['game_nickname'] ?? null) ? trim($data['game_nickname']) : null,
                'whatsapp_number' => $this->normalizeWhatsapp($data['whatsapp_number']),
                'payment_method' => $method['code'],
                'product_price' => $productPrice,
                'payment_fee' => $paymentFee,
                'discount_amount' => $discountAmount,
                'total_amount' => $totalAmount,
                'payment_status' => 'pending',
                'fulfillment_status' => 'waiting',
            ]);
            $order->recordStatusHistory('Pesanan dibuat melalui checkout.'); // <-- Tambahkan ini

            return $order; // <-- Tambahkan ini
        });
    }

    public function markPaid(Order $order, ?string $reference = null): Order
    {
        return DB::transaction(function () use ($order, $reference): Order {
            $locked = Order::where('id', $order->id)->lockForUpdate()->firstOrFail();

            if ($locked->payment_status === 'paid') {
                return $locked;
            }

            $locked->update([
                'payment_status' => 'paid',
                'payment_reference' => $reference ?: $locked->payment_reference,
                'paid_at' => now(),
                'fulfillment_status' => 'processing',
            ]);
            $locked->recordStatusHistory('Pembayaran dikonfirmasi lunas.'.($reference ? " Ref: {$reference}" : ''));

            ProcessTopUpJob::dispatch($locked->id)->afterCommit();

            return $locked;
        });
    }

    private function normalizeWhatsapp(string $phone): string
    {
        $digits = preg_replace('/\D+/', '', $phone) ?? '';
        if (str_starts_with($digits, '0')) {
            return '62'.substr($digits, 1);
        }

        return $digits;
    }
}