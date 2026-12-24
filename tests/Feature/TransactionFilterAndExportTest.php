<?php

use App\Http\Controllers\Admin\TransactionController;
use App\Models\Game;
use App\Models\Order;
use App\Models\Product;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Inertia\Testing\AssertableInertia as Assert;

uses(RefreshDatabase::class);

function setupSampleOrders(): User
{
    $admin = User::factory()->create();
    $admin->forceFill([
        'role' => 'admin',
        'is_admin' => true,
        'is_active' => true,
        'two_factor_secret' => encrypt('JBSWY3DPEHPK3PXP'),
        'two_factor_confirmed_at' => now(),
    ])->save();

    $game = Game::create([
        'slug' => 'mobile-legends',
        'name' => 'Mobile Legends',
        'publisher' => 'Moonton',
        'category' => 'game',
        'server_required' => true,
        'is_popular' => true,
        'is_active' => true,
    ]);

    $product = Product::create([
        'game_id' => $game->id,
        'sku_code' => 'ML86',
        'name' => '86 Diamonds',
        'cost_price' => 19000,
        'selling_price' => 21000,
        'is_active' => true,
    ]);

    // 2026-12-19 16:30 UTC = 2026-12-19 23:30 WIB
    $orderDay19 = Order::create([
        'invoice_number' => 'INV-TEST-19',
        'game_id' => $game->id,
        'product_id' => $product->id,
        'game_user_id' => '11111',
        'game_server_id' => '1001',
        'whatsapp_number' => '6281234567890',
        'payment_method' => 'qris',
        'product_price' => 21000,
        'payment_fee' => 1000,
        'discount_amount' => 0,
        'total_amount' => 22000,
        'payment_status' => 'paid',
        'fulfillment_status' => 'success',
    ]);
    DB::table('orders')->where('id', $orderDay19->id)->update(['created_at' => '2026-12-19 16:30:00']);

    // 2026-12-19 17:30 UTC = 2026-12-20 00:30 WIB
    $orderDay20 = Order::create([
        'invoice_number' => 'INV-TEST-20',
        'game_id' => $game->id,
        'product_id' => $product->id,
        'game_user_id' => '22222',
        'game_server_id' => '2002',
        'whatsapp_number' => '6289876543210',
        'payment_method' => 'bca_va',
        'product_price' => 21000,
        'payment_fee' => 4000,
        'discount_amount' => 0,
        'total_amount' => 25000,
        'payment_status' => 'paid',
        'fulfillment_status' => 'success',
    ]);
    DB::table('orders')->where('id', $orderDay20->id)->update(['created_at' => '2026-12-19 17:30:00']);

    return $admin;
}

it('memfilter transaksi berdasarkan tanggal tunggal WIB dengan akurat', function () {
    $admin = setupSampleOrders();

    $this->actingAs($admin)
        ->get('/admin/transactions?date=2026-12-20')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('Admin/Transactions')
            ->where('summary.total_count', 1)
            ->where('summary.total_revenue', 25000)
            ->where('orders.data.0.invoice_number', 'INV-TEST-20')
            ->where('orders.data.0.whatsapp_masked', fn (string $val) => str_contains($val, '*'))
            ->missing('orders.data.0.whatsapp_number')
        );
});

it('memfilter transaksi berdasarkan rentang tanggal WIB dan menghitung total pendapatan', function () {
    $admin = setupSampleOrders();

    $this->actingAs($admin)
        ->get('/admin/transactions?date_from=2026-12-19&date_to=2026-12-20')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->where('summary.total_count', 2)
            ->where('summary.total_revenue', 47000)
        );
});

it('menampilkan nomor WhatsApp penuh hanya pada endpoint detail', function () {
    $admin = setupSampleOrders();
    $order = Order::where('invoice_number', 'INV-TEST-20')->firstOrFail();

    $this->actingAs($admin)
        ->getJson("/admin/transactions/{$order->id}")
        ->assertOk()
        ->assertJsonPath('whatsapp_number', '6289876543210');
});

it('mencegah formula injection pada ekspor CSV', function () {
    expect(TransactionController::escapeCsvCell('=SUM(A1:A2)'))->toBe("'=SUM(A1:A2)");
    expect(TransactionController::escapeCsvCell('+628123456'))->toBe("'+628123456");
    expect(TransactionController::escapeCsvCell('-100'))->toBe("'-100");
    expect(TransactionController::escapeCsvCell('@cmd'))->toBe("'@cmd");
    expect(TransactionController::escapeCsvCell('INV-20261224-ABCD'))->toBe('INV-20261224-ABCD');
});