import type { FormEvent } from "react";
import { router, useForm } from "@inertiajs/react";
import AdminLayout from "@/layouts/AdminLayout";

interface PromoItem {
    id: number;
    code: string;
    discount_type: "percent" | "fixed";
    discount_value: number;
    max_discount: number | null;
    min_purchase: number;
    quota: number;
    used_count: number;
    is_active: boolean;
}

export default function Promos({ promos }: { promos: PromoItem[] }) {
    const form = useForm({
        code: "",
        discount_type: "percent" as "percent" | "fixed",
        discount_value: "10",
        max_discount: "10000",
        min_purchase: "15000",
        quota: "100",
        is_active: true,
    });

    const submit = (e: FormEvent) => {
        e.preventDefault();
        form.post("/admin/promos", { onSuccess: () => form.reset("code") });
    };

    const toggleActive = (promo: PromoItem) => {
        router.patch(`/admin/promos/${promo.id}`, {
            discount_type: promo.discount_type,
            discount_value: promo.discount_value,
            max_discount: promo.max_discount,
            min_purchase: promo.min_purchase,
            quota: promo.quota,
            is_active: !promo.is_active,
        });
    };

    return (
        <AdminLayout title="Promo">
            <div className="space-y-6">
                <form
                    onSubmit={submit}
                    className="grid gap-3 rounded-2xl border border-purple-500/20 bg-[#121226] p-4 sm:grid-cols-3 lg:grid-cols-7"
                >
                    <input
                        value={form.data.code}
                        onChange={(e) =>
                            form.setData("code", e.target.value.toUpperCase())
                        }
                        placeholder="Kode Promo"
                        className="rounded-xl border border-white/15 bg-black/40 px-3 py-2 text-xs"
                    />
                    <select
                        value={form.data.discount_type}
                        onChange={(e) =>
                            form.setData(
                                "discount_type",
                                e.target.value as "percent" | "fixed",
                            )
                        }
                        className="rounded-xl border border-white/15 bg-black/40 px-3 py-2 text-xs"
                    >
                        <option value="percent">Persen (%)</option>
                        <option value="fixed">Nominal (Rp)</option>
                    </select>
                    <input
                        type="number"
                        value={form.data.discount_value}
                        onChange={(e) =>
                            form.setData("discount_value", e.target.value)
                        }
                        placeholder="Nilai"
                        className="rounded-xl border border-white/15 bg-black/40 px-3 py-2 text-xs"
                    />
                    <input
                        type="number"
                        value={form.data.max_discount}
                        onChange={(e) =>
                            form.setData("max_discount", e.target.value)
                        }
                        placeholder="Maks. Diskon"
                        className="rounded-xl border border-white/15 bg-black/40 px-3 py-2 text-xs"
                    />
                    <input
                        type="number"
                        value={form.data.min_purchase}
                        onChange={(e) =>
                            form.setData("min_purchase", e.target.value)
                        }
                        placeholder="Min. Beli"
                        className="rounded-xl border border-white/15 bg-black/40 px-3 py-2 text-xs"
                    />
                    <input
                        type="number"
                        value={form.data.quota}
                        onChange={(e) => form.setData("quota", e.target.value)}
                        placeholder="Kuota"
                        className="rounded-xl border border-white/15 bg-black/40 px-3 py-2 text-xs"
                    />
                    <button
                        type="submit"
                        disabled={form.processing}
                        className="rounded-xl bg-purple-600 px-4 py-2 text-xs font-semibold hover:bg-purple-500"
                    >
                        Tambah
                    </button>
                </form>

                <div className="overflow-x-auto rounded-2xl border border-purple-500/20 bg-[#121226]">
                    <table className="w-full text-left text-xs">
                        <thead className="bg-black/30 text-gray-400">
                            <tr>
                                <th className="px-3 py-3">Kode</th>
                                <th className="px-3 py-3">Diskon</th>
                                <th className="px-3 py-3">Min. Beli</th>
                                <th className="px-3 py-3">Terpakai / Kuota</th>
                                <th className="px-3 py-3">Status</th>
                                <th className="px-3 py-3">Aksi</th>
                            </tr>
                        </thead>
                        <tbody>
                            {promos.map((p) => (
                                <tr
                                    key={p.id}
                                    className="border-t border-white/10"
                                >
                                    <td className="px-3 py-3 font-mono text-cyan-300">
                                        {p.code}
                                    </td>
                                    <td className="px-3 py-3">
                                        {p.discount_type === "percent"
                                            ? `${p.discount_value}%`
                                            : `Rp ${p.discount_value.toLocaleString("id-ID")}`}
                                    </td>
                                    <td className="px-3 py-3">
                                        Rp{" "}
                                        {p.min_purchase.toLocaleString("id-ID")}
                                    </td>
                                    <td className="px-3 py-3">
                                        {p.used_count} / {p.quota}
                                    </td>
                                    <td className="px-3 py-3">
                                        {p.is_active ? "Aktif" : "Nonaktif"}
                                    </td>
                                    <td className="px-3 py-3">
                                        <button
                                            type="button"
                                            onClick={() => toggleActive(p)}
                                            className="rounded-lg border border-white/15 px-3 py-1 hover:bg-white/10"
                                        >
                                            {p.is_active
                                                ? "Nonaktifkan"
                                                : "Aktifkan"}
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </AdminLayout>
    );
}
