<?php

use App\Http\Controllers\Admin\AccountController;
use App\Http\Controllers\Admin\ActivityLogController;
use App\Http\Controllers\Admin\AdminDashboardController;
use App\Http\Controllers\Admin\ProductController;
use App\Http\Controllers\Admin\PromoController;
use App\Http\Controllers\Admin\TransactionController;
use App\Http\Controllers\CheckoutController;
use App\Http\Controllers\StoreController;
use Illuminate\Support\Facades\Route;

// Area Toko Publik (tanpa sidebar admin)
Route::get('/', [StoreController::class, 'home'])->name('home');
Route::get('/game/{game:slug}', [StoreController::class, 'game'])->name('game.show');
Route::get('/cek-transaksi', [StoreController::class, 'track'])->name('orders.track');
Route::get('/bantuan', [StoreController::class, 'info'])->defaults('page', 'bantuan')->name('info.help');
Route::get('/syarat-ketentuan', [StoreController::class, 'info'])->defaults('page', 'syarat')->name('info.terms');
Route::get('/kebijakan-privasi', [StoreController::class, 'info'])->defaults('page', 'privasi')->name('info.privacy');
Route::get('/kebijakan-refund', [StoreController::class, 'info'])->defaults('page', 'refund')->name('info.refund');

Route::post('/checkout', [CheckoutController::class, 'store'])
    ->middleware('throttle:15,1')
    ->name('checkout.store');

Route::post('/sandbox/pay/{order:invoice_number}', [CheckoutController::class, 'simulateSandboxPay'])
    ->name('sandbox.pay');

// Redirect bawaan starter kit
Route::middleware(['auth', 'role:admin,developer', 'require.2fa'])
    ->get('/dashboard', fn () => redirect()->route('admin.dashboard'))
    ->name('dashboard');

// Area Admin & Developer (wajib login + role + 2FA terkonfirmasi)
Route::middleware(['auth', 'role:admin,developer', 'require.2fa'])
    ->prefix('admin')
    ->name('admin.')
    ->group(function (): void {
        Route::get('/', [AdminDashboardController::class, 'index'])->name('dashboard');

        Route::get('/transactions', [TransactionController::class, 'index'])->name('transactions.index');
        Route::get('/transactions/export', [TransactionController::class, 'export'])->name('transactions.export');
        Route::get('/transactions/{order}', [TransactionController::class, 'show'])->name('transactions.show');
        Route::post('/orders/{order}/retry', [AdminDashboardController::class, 'retryOrder'])->name('orders.retry');

        Route::get('/products', [ProductController::class, 'index'])->name('products.index');
        Route::post('/products', [ProductController::class, 'store'])->name('products.store');
        Route::patch('/products/{product}', [AdminDashboardController::class, 'updateProduct'])->name('products.update');

        Route::get('/promos', [PromoController::class, 'index'])->name('promos.index');
        Route::post('/promos', [PromoController::class, 'store'])->name('promos.store');
        Route::patch('/promos/{promo}', [PromoController::class, 'update'])->name('promos.update');

        // Khusus Developer (dicek ketat di server)
        Route::middleware(['role:developer'])->group(function (): void {
            Route::get('/accounts', [AccountController::class, 'index'])->name('accounts.index');
            Route::post('/accounts', [AccountController::class, 'store'])->name('accounts.store');
            Route::patch('/accounts/{user}', [AccountController::class, 'update'])->name('accounts.update');
            Route::delete('/accounts/{user}', [AccountController::class, 'destroy'])->name('accounts.destroy');

            Route::get('/logs', [ActivityLogController::class, 'index'])->name('logs.index');
        });
    });

require __DIR__.'/settings.php';