<?php

namespace App\Providers;

use App\Models\User;
use App\Services\ActivityLogger;
use Illuminate\Auth\Events\Failed;
use Illuminate\Auth\Events\Login;
use Illuminate\Auth\Events\Logout;
use Illuminate\Support\Facades\Event;
use Illuminate\Support\Facades\URL;
use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    public function register(): void
    {
        //
    }

    public function boot(): void
    {
        if (app()->isProduction()) {
            URL::forceScheme('https');
        }

        Event::listen(Login::class, function (Login $event): void {
            if ($event->user instanceof User) {
                $event->user->forceFill(['last_login_at' => now()])->saveQuietly();
                ActivityLogger::record(
                    'auth.login',
                    "Login berhasil: {$event->user->email} ({$event->user->role})",
                    $event->user,
                    ['role' => $event->user->role],
                    $event->user,
                );
            }
        });

        Event::listen(Failed::class, function (Failed $event): void {
            $email = (string) ($event->credentials['email'] ?? 'tidak diketahui');
            ActivityLogger::record(
                'auth.login_failed',
                "Percobaan login gagal untuk email: {$email}",
                $event->user instanceof User ? $event->user : null,
                ['email' => $email],
                null,
            );
        });

        Event::listen(Logout::class, function (Logout $event): void {
            if ($event->user instanceof User) {
                ActivityLogger::record(
                    'auth.logout',
                    "Logout: {$event->user->email}",
                    $event->user,
                    [],
                    $event->user,
                );
            }
        });
    }
}