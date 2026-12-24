<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Promo;
use App\Services\ActivityLogger;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class PromoController extends Controller
{
    public function index(): Response
    {
        return Inertia::render('Admin/Promos', [
            'promos' => Promo::latest()->get(),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'code' => ['required', 'string', 'max:40', 'unique:promos,code'],
            'discount_type' => ['required', 'in:percent,fixed'],
            'discount_value' => ['required', 'integer', 'min:1'],
            'max_discount' => ['nullable', 'integer', 'min:0'],
            'min_purchase' => ['required', 'integer', 'min:0'],
            'quota' => ['required', 'integer', 'min:0'],
            'is_active' => ['boolean'],
        ]);

        $promo = Promo::create([
            ...$data,
            'code' => strtoupper(trim($data['code'])),
            'is_active' => (bool) ($data['is_active'] ?? true),
        ]);

        ActivityLogger::record('promo.created', "Promo {$promo->code} dibuat.", $promo, $data);

        return back()->with('success', "Promo {$promo->code} berhasil ditambahkan.");
    }

    public function update(Request $request, Promo $promo): RedirectResponse
    {
        $data = $request->validate([
            'discount_type' => ['required', 'in:percent,fixed'],
            'discount_value' => ['required', 'integer', 'min:1'],
            'max_discount' => ['nullable', 'integer', 'min:0'],
            'min_purchase' => ['required', 'integer', 'min:0'],
            'quota' => ['required', 'integer', 'min:0'],
            'is_active' => ['required', 'boolean'],
        ]);

        $promo->update($data);

        ActivityLogger::record('promo.updated', "Promo {$promo->code} diperbarui.", $promo, $data);

        return back()->with('success', "Promo {$promo->code} berhasil diperbarui.");
    }
}