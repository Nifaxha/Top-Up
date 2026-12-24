<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Game;
use App\Models\Product;
use App\Services\ActivityLogger;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class ProductController extends Controller
{
    public function index(): Response
    {
        return Inertia::render('Admin/Products', [
            'games' => Game::orderBy('name')->get(['id', 'name']),
            'products' => Product::with('game:id,name')->orderBy('game_id')->orderBy('selling_price')->get(),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'game_id' => ['required', 'integer', 'exists:games,id'],
            'sku_code' => ['required', 'string', 'max:50', 'unique:products,sku_code'],
            'name' => ['required', 'string', 'max:120'],
            'cost_price' => ['required', 'integer', 'min:0'],
            'selling_price' => ['required', 'integer', 'min:100'],
            'is_active' => ['boolean'],
        ]);

        $product = Product::create([
            'game_id' => $data['game_id'],
            'sku_code' => strtoupper(trim($data['sku_code'])),
            'name' => trim($data['name']),
            'cost_price' => $data['cost_price'],
            'selling_price' => $data['selling_price'],
            'is_active' => (bool) ($data['is_active'] ?? true),
        ]);

        ActivityLogger::record(
            'product.created',
            "Produk baru ditambahkan: {$product->sku_code} ({$product->name}).",
            $product,
            $product->only(['sku_code', 'name', 'cost_price', 'selling_price']),
        );

        return back()->with('success', "Produk {$product->name} berhasil ditambahkan.");
    }
}