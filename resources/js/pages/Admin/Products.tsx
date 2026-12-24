import { useState, type FormEvent } from "react";
import { router, useForm } from "@inertiajs/react";
import AdminLayout from "@/layouts/AdminLayout";

interface ProductItem {
    id: number;
    sku_code: string;
    name: string;
    cost_price: number;
    selling_price: number;
    is_active: boolean;
    game?: { name: string } | null;
}

function ProductRow({ product }: { product: ProductItem }) {
    const [cost, setCost] = useState(String(product.cost_price));
    const [sell, setSell] = useState(String(product.selling_price));
    const [active, setActive] = useState(product.is_active);
    const [saving, setSaving] = useState(false);

    const save = () => {
        setSaving(true);
        router.patch(
            `/admin/products/${product.id}`,
            {
                cost_price: Number(cost),
                selling_price: Number(sell),
                is_active: active,
            },
            { preserveScroll: true, onFinish: () => setSaving(false) },
        );
    };

    return (
        <tr className="border-t border-white/10 text-xs">
            <td className="px-3 py-2">{product.game?.name}</td>
            <td className="px-3 py-2 font-mono text-cyan-300">
                {product.sku_code}
            </td>
            <td className="px-3 py-2">{product.name}</td>
            <td className="px-3 py-2">
                <input
                    type="number"
                    value={cost}
                    onChange={(e) => setCost(e.target.value)}
                    className="w-24 rounded-lg border border-white/15 bg-black/40 px-2 py-1"
                />
            </td>
            <td className="px-3 py-2">
                <input
                    type="number"
                    value={sell}
                    onChange={(e) => setSell(e.target.value)}
                    className="w-24 rounded-lg border border-white/15 bg-black/40 px-2 py-1"
                />
            </td>
            <td className="px-3 py-2">
                <label className="inline-flex items-center gap-1.5">
                    <input
                        type="checkbox"
                        checked={active}
                        onChange={(e) => setActive(e.target.checked)}
                    />
                    {active ? "Aktif" : "Off"}
                </label>
            </td>
            <td className="px-3 py-2">
                <button
                    type="button"
                    onClick={save}
                    disabled={saving}
                    className="rounded-lg bg-purple-600 px-3 py-1 font-semibold hover:bg-purple-500 disabled:opacity-50"
                >
                    {saving ? "..." : "Simpan"}
                </button>
            </td>
        </tr>
    );
}

export default function Products({
    games,
    products,
}: {
    games: Array<{ id: number; name: string }>;
    products: ProductItem[];
}) {
    const form = useForm({
        game_id: games[0]?.id ? String(games[0].id) : "",
        sku_code: "",
        name: "",
        cost_price: "",
        selling_price: "",
        is_active: true,
    });

    const submitNew = (e: FormEvent) => {
        e.preventDefault();
        form.post("/admin/products", {
            onSuccess: () =>
                form.reset("sku_code", "name", "cost_price", "selling_price"),
        });
    };

    return (
        <AdminLayout title="Produk">
            <div className="space-y-6">
                <form
                    onSubmit={submitNew}
                    className="grid gap-3 rounded-2xl border border-purple-500/20 bg-[#121226] p-4 sm:grid-cols-3 lg:grid-cols-6"
                >
                    <select
                        value={form.data.game_id}
                        onChange={(e) =>
                            form.setData("game_id", e.target.value)
                        }
                        className="rounded-xl border border-white/15 bg-black/40 px-3 py-2 text-xs"
                    >
                        {games.map((g) => (
                            <option key={g.id} value={g.id}>
                                {g.name}
                            </option>
                        ))}
                    </select>
                    <input
                        value={form.data.sku_code}
                        onChange={(e) =>
                            form.setData(
                                "sku_code",
                                e.target.value.toUpperCase(),
                            )
                        }
                        placeholder="SKU (contoh: ML344)"
                        className="rounded-xl border border-white/15 bg-black/40 px-3 py-2 text-xs"
                    />
                    <input
                        value={form.data.name}
                        onChange={(e) => form.setData("name", e.target.value)}
                        placeholder="Nama nominal"
                        className="rounded-xl border border-white/15 bg-black/40 px-3 py-2 text-xs"
                    />
                    <input
                        type="number"
                        value={form.data.cost_price}
                        onChange={(e) =>
                            form.setData("cost_price", e.target.value)
                        }
                        placeholder="Harga modal"
                        className="rounded-xl border border-white/15 bg-black/40 px-3 py-2 text-xs"
                    />
                    <input
                        type="number"
                        value={form.data.selling_price}
                        onChange={(e) =>
                            form.setData("selling_price", e.target.value)
                        }
                        placeholder="Harga jual"
                        className="rounded-xl border border-white/15 bg-black/40 px-3 py-2 text-xs"
                    />
                    <button
                        type="submit"
                        disabled={form.processing}
                        className="rounded-xl bg-cyan-600 px-4 py-2 text-xs font-semibold hover:bg-cyan-500"
                    >
                        Tambah Produk
                    </button>
                </form>

                <div className="overflow-x-auto rounded-2xl border border-purple-500/20 bg-[#121226]">
                    <table className="w-full text-left">
                        <thead className="bg-black/30 text-xs text-gray-400">
                            <tr>
                                <th className="px-3 py-3">Game</th>
                                <th className="px-3 py-3">SKU</th>
                                <th className="px-3 py-3">Nominal</th>
                                <th className="px-3 py-3">Modal (Rp)</th>
                                <th className="px-3 py-3">Jual (Rp)</th>
                                <th className="px-3 py-3">Status</th>
                                <th className="px-3 py-3">Aksi</th>
                            </tr>
                        </thead>
                        <tbody>
                            {products.map((p) => (
                                <ProductRow key={p.id} product={p} />
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </AdminLayout>
    );
}
