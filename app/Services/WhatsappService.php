<?php

namespace App\Services;

use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

class WhatsappService
{
    public function send(string $phone, string $message): void
    {
        if (config('services.whatsapp.log_only', true)) {
            Log::info('[WA SANDBOX]', ['to' => $phone, 'message' => $message]);

            return;
        }

        $url = (string) config('services.whatsapp.url');
        $token = (string) config('services.whatsapp.token');

        if ($url === '' || $token === '') {
            return;
        }

        try {
            Http::withToken($token)
                ->timeout(10)
                ->post($url, [
                    'target' => $phone,
                    'message' => $message,
                ]);
        } catch (\Throwable $e) {
            Log::warning('WA send failed', ['to' => $phone, 'error' => $e->getMessage()]);
        }
    }
}   