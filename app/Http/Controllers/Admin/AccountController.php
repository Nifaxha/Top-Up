<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Services\ActivityLogger;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class AccountController extends Controller
{
    public function index(): Response
    {
        $accounts = User::orderByRaw("CASE role WHEN 'developer' THEN 1 WHEN 'admin' THEN 2 ELSE 3 END")
            ->orderBy('name')
            ->get()
            ->map(fn (User $u): array => [
                'id' => $u->id,
                'name' => $u->name,
                'email' => $u->email,
                'role' => $u->role,
                'is_active' => (bool) $u->is_active,
                'two_factor_enabled' => $u->hasConfirmedTwoFactor(),
                'last_login_wib' => $u->last_login_at?->copy()->timezone('Asia/Jakarta')->format('d/m/Y H:i').' WIB',
            ]);

        return Inertia::render('Admin/Accounts', [
            'accounts' => $accounts,
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'name' => ['required', 'string', 'max:120'],
            'email' => ['required', 'email', 'max:255', 'unique:users,email'],
            'role' => ['required', 'in:admin,developer'],
            'password' => ['required', 'string', 'min:10'],
        ]);

        $user = User::create([
            'name' => trim($data['name']),
            'email' => strtolower(trim($data['email'])),
            'password' => Hash::make($data['password']),
            'role' => $data['role'],
            'is_admin' => true,
            'is_active' => true,
            'email_verified_at' => now(),
        ]);

        ActivityLogger::record(
            'account.created',
            "Akun {$user->email} ({$user->role}) dibuat oleh developer.",
            $user,
            ['role' => $user->role],
        );

        return back()->with('success', "Akun {$user->email} berhasil dibuat.");
    }

    public function update(Request $request, User $user): RedirectResponse
    {
        $data = $request->validate([
            'name' => ['required', 'string', 'max:120'],
            'role' => ['required', Rule::in(['user', 'admin', 'developer'])],
            'is_active' => ['required', 'boolean'],
            'password' => ['nullable', 'string', 'min:10'],
        ]);

        if ($user->id === $request->user()->id && ($data['role'] !== 'developer' || ! $data['is_active'])) {
            return back()->with('error', 'Anda tidak dapat menurunkan role atau menonaktifkan akun sendiri.');
        }

        $payload = [
            'name' => trim($data['name']),
            'role' => $data['role'],
            'is_admin' => in_array($data['role'], ['admin', 'developer'], true),
            'is_active' => $data['is_active'],
        ];

        if (! empty($data['password'])) {
            $payload['password'] = Hash::make($data['password']);
        }

        $user->update($payload);

        ActivityLogger::record(
            'account.updated',
            "Akun {$user->email} diperbarui (role: {$data['role']}, aktif: ".($data['is_active'] ? 'ya' : 'tidak').').',
            $user,
            ['role' => $data['role'], 'is_active' => $data['is_active'], 'password_changed' => ! empty($data['password'])],
        );

        return back()->with('success', "Akun {$user->email} berhasil diperbarui.");
    }

    public function destroy(Request $request, User $user): RedirectResponse
    {
        if ($user->id === $request->user()->id) {
            return back()->with('error', 'Tidak dapat menghapus akun sendiri.');
        }

        $email = $user->email;
        $user->delete();

        ActivityLogger::record('account.deleted', "Akun {$email} dihapus.", null, ['email' => $email]);

        return back()->with('success', "Akun {$email} berhasil dihapus.");
    }
}