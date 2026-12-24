<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class EnsureTwoFactorConfirmed
{
    public function handle(Request $request, Closure $next): Response
    {
        $user = $request->user();

        if (! $user) {
            return redirect()->route('login');
        }

        if ($user->canAccessAdmin() && ! $user->hasConfirmedTwoFactor()) {
            if ($request->expectsJson()) {
                return response()->json([
                    'message' => '2FA wajib diaktifkan dan dikonfirmasi terlebih dahulu.',
                ], 403);
            }

            return redirect()
                ->route('security.edit')
                ->with('error', 'Wajib mengaktifkan dan mengonfirmasi 2FA sebelum mengakses panel admin.');
        }

        return $next($request);
    }
}