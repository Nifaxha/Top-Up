<?php

namespace App\Services;

use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Str;

class DigiflazzService
{
    public function topup(string $skuCode, string $customerNo, string $refId): array
    {
        $username = (string) config('services.digiflazz.username');
        $apiKey = (string) config('services.digiflazz.api_key');
        $isProduction = (bool) config('services.digiflazz.is_production');
        $sandboxFake = (bool) config('services.digiflazz.sandbox_fake');

        if (! $isProduction && $sandboxFake) {
            return [
                'status' => 'success',
                'sn' => 'SN-FAKE-'.strtoupper(Str::random(10)),
                'message' => 'Transaksi sandbox simulasi berhasil.',
            ];
        }

        $payload = [
            'username' => $username,
            'buyer_sku_code' => $skuCode,
            'customer_no' => $customerNo,
            'ref_id' => $refId,
            'sign' => md5($username.$apiKey.$refId),
        ];

        if (! $isProduction) {
            $payload['testing'] = true;
        }

        try {
            $response = Http::timeout(20)
                ->post('https://api.digiflazz.com/v1/transaction', $payload);

            $data = $response->json('data') ?? [];
            $rawStatus = strtolower((string) ($data['status'] ?? ''));

            return [
                'status' => match ($rawStatus) {
                    'sukses' => 'success',
                    'gagal' => 'failed',
                    default => 'processing',
                },
                'sn' => (string) ($data['sn'] ?? ''),
                'message' => (string) ($data['message'] ?? 'Menunggu konfirmasi supplier.'),
            ];
        } catch (\Throwable $e) {
            Log::error('Digiflazz request error', [
                'ref_id' => $refId,
                'error' => $e->getMessage(),
            ]);

            return [
                'status' => 'failed',
                'sn' => '',
                'message' => 'Gagal menghubungi supplier: '.$e->getMessage(),
            ];
        }
    }

    public function verifyWebhookSignature(string $rawBody, ?string $signatureHeader): bool
    {
        $secret = (string) config('services.digiflazz.webhook_secret');
        if ($secret === '' || ! $signatureHeader) {
            return false;
        }

        $expected = 'sha1='.hash_hmac('sha1', $rawBody, $secret);

        return hash_equals($expected, $signatureHeader);
    }

    public function checkNickname(string $gameSlug, string $userId, ?string $serverId = null): array
    {
        // Stub lokal/sandbox — ganti dengan endpoint API cek nickname provider saat produksi
        if (blank($userId)) {
            return ['valid' => false, 'nickname' => null, 'message' => 'User ID kosong.'];
        }

        return [
            'valid' => true,
            'nickname' => 'Player_'.substr(preg_replace('/\W+/', '', $userId) ?: 'ID', -4),
            'game' => $gameSlug,
            'server' => $serverId,
        ];
    }
}