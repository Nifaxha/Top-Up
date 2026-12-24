<?php

namespace App\Http\Controllers;

use App\Models\Order;
use App\Models\WebhookLog;
use App\Services\DigiflazzService;
use App\Services\OrderService;
use App\Services\WhatsappService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class WebhookController extends Controller
{
    public function checkNickname(Request $request, DigiflazzService $digiflazz): JsonResponse
    {
        $validated = $request->validate([
            'game_slug' => ['required', 'string', 'max:60'],
            'user_id' => ['required', 'string', 'max:60'],
            'server_id' => ['nullable', 'string', 'max:40'],
        ]);

        return response()->json(
            $digiflazz->checkNickname(
                $validated['game_slug'],
                $validated['user_id'],
                $validated['server_id'] ?? null,
            )
        );
    }

    public function midtrans(
        Request $request,
        MidtransService $midtrans,
        OrderService $orderService,
    ): JsonResponse {
        $payload = $request->all();
        $valid = $midtrans->verifySignature($payload);
        $invoice = (string) ($payload['order_id'] ?? '');

        WebhookLog::create([
            'provider' => 'midtrans',
            'event_type' => (string) ($payload['transaction_status'] ?? 'unknown'),
            'invoice_number' => $invoice ?: null,
            'signature_valid' => $valid,
            'payload' => $payload,
        ]);

        if (! $valid) {
            return response()->json(['message' => 'Invalid signature'], 403);
        }

        $order = Order::where('invoice_number', $invoice)->first();
        if (! $order) {
            return response()->json(['message' => 'Order not found'], 404);
        }

        // Pastikan nominal webhook cocok dengan total server-side
        $paidAmount = (int) round((float) ($payload['gross_amount'] ?? 0));
        if ($paidAmount !== (int) $order->total_amount) {
            return response()->json(['message' => 'Amount mismatch'], 422);
        }

        $status = (string) ($payload['transaction_status'] ?? '');
        $statusCode = (string) ($payload['status_code'] ?? '');
        $fraudStatus = (string) ($payload['fraud_status'] ?? '');

        $isPaid = $statusCode === '200' && (
            $status === 'settlement'
            || ($status === 'capture' && $fraudStatus === 'accept')
        );

        if ($isPaid) {
            $orderService->markPaid($order, (string) ($payload['transaction_id'] ?? ''));
        } elseif ($order->payment_status !== 'paid' && in_array($status, ['expire', 'cancel', 'deny'], true)) {
            $order->update([
                'payment_status' => $status === 'expire' ? 'expired' : 'failed',
            ]);
            $order->recordStatusHistory("Webhook Midtrans: {$status}");
        }

        return response()->json(['message' => 'OK']);
    }

    public function digiflazz(
        Request $request,
        DigiflazzService $digiflazz,
        WhatsappService $whatsapp,
    ): JsonResponse {
        $rawBody = $request->getContent();
        $signature = $request->header('X-Hub-Signature');
        $event = $request->header('X-Digiflazz-Event');
        $payload = $request->all();
        $data = $payload['data'] ?? [];
        $refId = (string) ($data['ref_id'] ?? '');
        $valid = $digiflazz->verifyWebhookSignature($rawBody, $signature);

        WebhookLog::create([
            'provider' => 'digiflazz',
            'event_type' => $event ?: 'unknown',
            'invoice_number' => $refId ?: null,
            'signature_valid' => $valid,
            'payload' => $payload,
        ]);

        if (! $valid) {
            return response()->json(['message' => 'Invalid signature'], 403);
        }

        $order = Order::with(['game', 'product'])
            ->where('supplier_ref_id', $refId)
            ->orWhere('invoice_number', $refId)
            ->first();

        if (! $order) {
            return response()->json(['message' => 'Order not found'], 404);
        }

        $rawStatus = strtolower((string) ($data['status'] ?? ''));
        $newStatus = match ($rawStatus) {
            'sukses' => 'success',
            'gagal' => 'failed',
            default => 'processing',
        };

        $order->update([
            'fulfillment_status' => $newStatus,
            'supplier_sn' => (string) ($data['sn'] ?? $order->supplier_sn),
            'supplier_message' => (string) ($data['message'] ?? $order->supplier_message),
        ]);
        $order->recordStatusHistory("Webhook Digiflazz: {$newStatus} — {$order->supplier_message}");

        if ($newStatus === 'success') {
            $whatsapp->send(
                $order->whatsapp_number,
                "Top up *{$order->game->name}* ({$order->product->name}) berhasil!\n"
                ."Invoice: {$order->invoice_number}\n"
                ."SN: {$order->supplier_sn}"
            );
        }

        return response()->json(['message' => 'OK']);
    }
}