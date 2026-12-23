<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Jobs\ProcessTopUpJob;
use App\Models\Order;
use App\Models\Product;
use App\Models\Promo;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class AdminDashboardController extends Controller
{
    public function index(): Response
    {
        return Inertia::render('Admin/Dashboard', [
            'stats' => [
                'revenue' => (int) Order::where('payment_status', 'paid')->sum('total_amount'),
                'paid_orders' => Order::where('payment_status', 'paid')->count(),
                'failed_orders' => Order::where('fulfillment_status', 'failed')->count(),
            ],
            'orders' => Order::with(['game', 'product'])->latest()->take(50)->get(),
            'products' => Product::with('game')->orderBy('game_id')->orderBy('selling_price')->get(),
            'promos' => Promo::latest()->get(),
        ]);
    }

    public function updateProduct(Request $request, Product $product): RedirectResponse
    {
        $data = $request->validate([
            'cost_price' => ['sometimes', 'integer', 'min:0'],
            'selling_price' => ['required', 'integer', 'min:100'],
            'is_active' => ['required', 'boolean'],
        ]);

        $product->update($data);

        return back()->with('success', "Produk {$product->name} berhasil diperbarui.");
    }

    public function retryOrder(Order $order): RedirectResponse
    {
        if ($order->payment_status !== 'paid' || $order->fulfillment_status !== 'failed') {
            return back()->with('error', 'Hanya pesanan lunas yang gagal kirim yang dapat di-retry.');
        }

        $order->update([
            'fulfillment_status' => 'processing',
            'supplier_ref_id' => $order->invoice_number.'-R'.now()->format('His'),
            'supplier_message' => 'Mengirim ulang pesanan...',
        ]);

        ProcessTopUpJob::dispatch($order->id);

        return back()->with('success', "Pesanan {$order->invoice_number} dimasukkan ulang ke antrean.");
    }
}