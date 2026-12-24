<?php

namespace App\Jobs;

use App\Models\Order;
use App\Services\DigiflazzService;
use App\Services\WhatsappService;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Queue\Queueable;

class ProcessTopUpJob implements ShouldQueue
{
    use Queueable;

    public int $tries = 3;

    public function __construct(public int $orderId) {}

    public function handle(DigiflazzService $digiflazz, WhatsappService $whatsapp): void
    {
        $order = Order::with(['game', 'product'])->find($this->orderId);

        if (! $order || $order->payment_status !== 'paid' || $order->fulfillment_status === 'success') {
            return;
        }

        $refId = $order->supplier_ref_id ?: $order->invoice_number;

        $order->update([
            'fulfillment_status' => 'processing',
            'supplier_ref_id' => $refId,
        ]);

        $order->recordStatusHistory('Mengirim permintaan top up ke supplier.');

        $customerNo = trim($order->game_user_id . ($order->game_server_id ?? ''));

        $result = $digiflazz->topup(
            skuCode: $order->product->sku_code,
            customerNo: $customerNo,
            refId: $refId,
        );

        $order->update([
            'fulfillment_status' => $result['status'],
            'supplier_sn' => $result['sn'] ?: $order->supplier_sn,
            'supplier_message' => $result['message'],
        ]);

        // <-- Tambahkan ini
        $order->recordStatusHistory($result['message'] ?: "Status supplier: {$result['status']}");

        $customerNo = trim($order->game_user_id . ($order->game_server_id ?? ''));

        $result = $digiflazz->topup(
            skuCode: $order->product->sku_code,
            customerNo: $customerNo,
            refId: $refId,
        );

        $order->update([
            'fulfillment_status' => $result['status'],
            'supplier_sn' => $result['sn'] ?: $order->supplier_sn,
            'supplier_message' => $result['message'],
        ]);

        if ($result['status'] === 'success') {
            $whatsapp->send(
                $order->whatsapp_number,
                "Top up *{$order->game->name}* ({$order->product->name}) berhasil!\n"
                ."Invoice: {$order->invoice_number}\n"
                ."SN: {$result['sn']}\n"
                .'Terima kasih sudah berbelanja di HarisPoP.'
            );
        } elseif ($result['status'] === 'failed') {
            $whatsapp->send(
                $order->whatsapp_number,
                "Mohon maaf, pesanan {$order->invoice_number} mengalami kendala: {$result['message']}. "
                .'Tim admin HarisPoP akan segera menindaklanjuti.'
            );
        }
    }
}