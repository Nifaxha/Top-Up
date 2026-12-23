<?php

use App\Http\Controllers\Admin\AdminDashboardController;
use App\Http\Controllers\CheckoutController;
use App\Http\Controllers\StoreController;
use Illuminate\Support\Facades\Route;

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

// Khusus pengujian lokal (otomatis 404 saat APP_ENV bukan local)
Route::post('/sandbox/pay/{order:invoice_number}', [CheckoutController::class, 'simulateSandboxPay'])
    ->name('sandbox.pay');

Route::middleware(['auth', 'admin'])
    ->get('/dashboard', fn () => redirect('/admin'))
    ->name('dashboard');

Route::middleware(['auth', 'admin'])->prefix('admin')->name('admin.')->group(function () {
    Route::get('/', [AdminDashboardController::class, 'index'])->name('dashboard');
    Route::patch('/products/{product}', [AdminDashboardController::class, 'updateProduct'])->name('products.update');
    Route::post('/orders/{order}/retry', [AdminDashboardController::class, 'retryOrder'])->name('orders.retry');
});

require __DIR__.'/settings.php';