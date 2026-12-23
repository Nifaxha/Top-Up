<?php

use App\Http\Controllers\WebhookController;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

Route::get('/user', function (Request $request) {
    return $request->user();
})->middleware('auth:sanctum');

Route::post('/check-nickname', [WebhookController::class, 'checkNickname'])
    ->middleware('throttle:30,1')
    ->name('api.check-nickname');

Route::prefix('webhooks')->group(function () {
    Route::post('/midtrans', [WebhookController::class, 'midtrans'])->name('webhooks.midtrans');
    Route::post('/digiflazz', [WebhookController::class, 'digiflazz'])->name('webhooks.digiflazz');
});