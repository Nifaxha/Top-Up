<?php

namespace App\Console\Commands;

use App\Models\User;
use App\Services\ActivityLogger;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Validator;

class CreateAdminAccount extends Command
{
    protected $signature = 'harispop:create-account
        {email : Email akun}
        {--name= : Nama tampilan akun}
        {--role=admin : Role akun (admin atau developer)}
        {--password= : Password akun (jika kosong akan diminta secara tersembunyi)}';

    protected $description = 'Membuat atau memperbarui akun admin/developer HarisPoP (registrasi publik dimatikan)';

    public function handle(): int
    {
        $email = strtolower(trim((string) $this->argument('email')));
        $role = strtolower(trim((string) $this->option('role')));
        $name = trim((string) ($this->option('name') ?: ucfirst($role).' HarisPoP'));
        $password = (string) ($this->option('password') ?: $this->secret('Masukkan password (min. 10 karakter)'));

        $validator = Validator::make(
            ['email' => $email, 'role' => $role, 'name' => $name, 'password' => $password],
            [
                'email' => ['required', 'email', 'max:255'],
                'role' => ['required', 'in:admin,developer'],
                'name' => ['required', 'string', 'max:120'],
                'password' => ['required', 'string', 'min:10'],
            ]
        );

        if ($validator->fails()) {
            foreach ($validator->errors()->all() as $error) {
                $this->error($error);
            }

            return self::FAILURE;
        }

        $user = User::updateOrCreate(
            ['email' => $email],
            [
                'name' => $name,
                'password' => Hash::make($password),
                'role' => $role,
                'is_admin' => true,
                'is_active' => true,
                'email_verified_at' => now(),
            ]
        );

        ActivityLogger::record(
            'account.cli_upsert',
            "Akun {$user->email} ({$role}) dibuat/diperbarui melalui perintah Artisan.",
            $user,
            ['role' => $role],
            $user,
        );

        $this->info("Berhasil! Akun {$user->email} aktif dengan role [{$role}].");
        $this->warn('Wajib aktifkan & konfirmasi 2FA saat pertama kali login di /settings/security.');

        return self::SUCCESS;
    }
}