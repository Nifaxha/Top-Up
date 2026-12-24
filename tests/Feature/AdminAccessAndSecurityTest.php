<?php

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;

uses(RefreshDatabase::class);

function makeRoleUser(string $role, bool $with2fa = true): User
{
    $user = User::factory()->create();
    $user->forceFill([
        'role' => $role,
        'is_admin' => in_array($role, ['admin', 'developer'], true),
        'is_active' => true,
        'two_factor_secret' => $with2fa ? encrypt('JBSWY3DPEHPK3PXP') : null,
        'two_factor_confirmed_at' => $with2fa ? now() : null,
    ])->save();

    return $user;
}

it('melarang tamu membuka halaman admin', function (string $url) {
    $this->get($url)->assertRedirect('/login');
})->with([
    '/admin',
    '/admin/transactions',
    '/admin/products',
    '/admin/promos',
    '/admin/accounts',
    '/admin/logs',
]);

it('menolak user biasa dengan status 403 di semua halaman admin', function (string $url) {
    $user = makeRoleUser('user', true);

    $this->actingAs($user)->get($url)->assertForbidden();
})->with([
    '/admin',
    '/admin/transactions',
    '/admin/products',
    '/admin/promos',
    '/admin/accounts',
    '/admin/logs',
]);

it('mengizinkan admin ke transaksi & produk tetapi menolak akses developer', function () {
    $admin = makeRoleUser('admin', true);

    $this->actingAs($admin)->get('/admin')->assertOk();
    $this->actingAs($admin)->get('/admin/transactions')->assertOk();
    $this->actingAs($admin)->get('/admin/products')->assertOk();
    $this->actingAs($admin)->get('/admin/accounts')->assertForbidden();
    $this->actingAs($admin)->get('/admin/logs')->assertForbidden();
});

it('mengizinkan developer membuka akun dan log aktivitas', function () {
    $dev = makeRoleUser('developer', true);

    $this->actingAs($dev)->get('/admin/accounts')->assertOk();
    $this->actingAs($dev)->get('/admin/logs')->assertOk();
});

it('mengarahkan admin tanpa 2FA terkonfirmasi ke halaman keamanan', function () {
    $admin = makeRoleUser('admin', false);

    $this->actingAs($admin)
        ->get('/admin')
        ->assertRedirect('/settings/security');
});

it('mematikan registrasi publik', function () {
    $this->get('/register')->assertNotFound();
});

it('membatasi percobaan login maksimal 5 kali per menit', function () {
    for ($i = 0; $i < 5; $i++) {
        $this->post('/login', [
            'email' => 'admin@harispop.id',
            'password' => 'salah-password',
        ]);
    }

    $this->post('/login', [
        'email' => 'admin@harispop.id',
        'password' => 'salah-password',
    ])->assertStatus(429);
});