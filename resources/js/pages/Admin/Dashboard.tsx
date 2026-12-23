import { useState } from "react";
import { Link, router, usePage } from "@inertiajs/react";

interface AdminOrder {
    id: number;
    invoice_number: string;
    game_user_id: string;
    game_server_id: string | null;
    total_amount: number;
    payment_status: string;
    fulfillment_status: string;
    supplier_sn: string | null;
    game?: { name: string } | null;
    product?: { name: string } | null;
}

interface AdminProduct {
    id: number;
    sku_code: string;
    name: string;
    cost_price: number;
    selling_price: number;
    is_active: boolean;
    game?: { name: string } | null;
}

interface AdminPromo {
    id: number;
    code: string;
    discount_type: string;
    discount_value: number;
    min_purchase: number;
    quota: number;
    used_count: number;
    is_active: boolean;
}

interface AdminDashboardProps {
    stats: {
        revenue: number;
        paid_orders: number;
        failed_orders: number;
    };
    orders: AdminOrder[];
    products: AdminProduct[];
    promos: AdminPromo[];
}

function ProductRow({ product }: { product: AdminProduct }) {
    const [cost, setCost] = useState(String(product.cost_price));
    const [sell, setSell] = useState(String(product.selling_price));
    const [active, setActive] = useState(product.is_active);
    const [saving, setSaving] = useState(false);

    const handleSave = () => {
        setSaving(true);
        router.patch(
            `/admin/products/${product.id}`,
            {
                cost_price: Number(cost),
                selling_price: Number(sell),
                is_active: active,
            },
            {
                preserveScroll: true,
                onFinish: () => setSaving(false),
            },
        );
    };

    return (
        <tr className="border-t border-white/10 text-xs">
            <td className="px-3 py-2 text-gray-300">{product.game?.name}</td>
            <td className="px-3 py-2 font-mono text-cyan-300">
                {product.sku_code}
            </td>
            <td className="px-3 py-2 text-white">{product.name}</td>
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
                <label className="inline-flex cursor-pointer items-center gap-1.5">
                    <input
                        type="checkbox"
                        checked={active}
                        onChange={(e) => setActive(e.target.checked)}
                    />
                    <span>{active ? "Aktif" : "Off"}</span>
                </label>
            </td>
            <td className="px-3 py-2">
                <button
                    type="button"
                    onClick={handleSave}
                    disabled={saving}
                    className="rounded-lg bg-purple-600 px-3 py-1 font-semibold text-white hover:bg-purple-500 disabled:opacity-50"
                >
                    {saving ? "..." : "Simpan"}
                </button>
            </td>
        </tr>
    );
}

export default function Dashboard({
    stats,
    orders,
    products,
    promos,
}: AdminDashboardProps) {
    const { props } = usePage<{
        flash?: { success?: string; error?: string };
    }>();

    const handleRetry = (orderId: number) => {
        router.post(
            `/admin/orders/${orderId}/retry`,
            {},
            { preserveScroll: true },
        );
    };

    return (
        <div className="min-h-screen bg-[#09090f] text-gray-100">
            <header className="border-b border-purple-500/20 bg-[#0d0d18]">
                <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
                    <h1 className="text-lg font-extrabold">
                        <span className="text-purple-400">HarisPoP</span>{" "}
                        <span className="text-cyan-400">Admin</span>
                    </h1>
                    <nav className="flex items-center gap-3 text-xs">
                        <Link
                            href="/"
                            className="text-gray-300 hover:text-white"
                        >
                            Lihat Toko
                        </Link>
                        <Link
                            href="/settings/security"
                            className="text-gray-300 hover:text-cyan-300"
                        >
                            Keamanan / 2FA
                        </Link>
                        <Link
                            href="/logout"
                            method="post"
                            as="button"
                            className="rounded-lg border border-rose-500/40 px-3 py-1.5 text-rose-300 hover:bg-rose-500/15"
                        >
                            Keluar
                        </Link>
                    </nav>
                </div>
            </header>

            <main className="mx-auto max-w-6xl space-y-8 px-4 py-6">
                {props.flash?.success && (
                    <div className="rounded-xl border border-emerald-500/40 bg-emerald-500/10 p-3 text-sm text-emerald-300">
                        {props.flash.success}
                    </div>
                )}
                {props.flash?.error && (
                    <div className="rounded-xl border border-rose-500/40 bg-rose-500/10 p-3 text-sm text-rose-300">
                        {props.flash.error}
                    </div>
                )}

                <section className="grid gap-4 sm:grid-cols-3">
                    <div className="rounded-2xl border border-purple-500/20 bg-[#121222] p-4">
                        <p className="text-xs text-gray-400">
                            Total Omzet Lunas
                        </p>
                        <p className="mt-1 text-2xl font-extrabold text-cyan-300">
                            Rp {stats.revenue.toLocaleString("id-ID")}
                        </p>
                    </div>
                    <div className="rounded-2xl border border-purple-500/20 bg-[#121222] p-4">
                        <p className="text-xs text-gray-400">Pesanan Lunas</p>
                        <p className="mt-1 text-2xl font-extrabold text-emerald-400">
                            {stats.paid_orders}
                        </p>
                    </div>
                    <div className="rounded-2xl border border-purple-500/20 bg-[#121222] p-4">
                        <p className="text-xs text-gray-400">
                            Pengiriman Gagal
                        </p>
                        <p className="mt-1 text-2xl font-extrabold text-rose-400">
                            {stats.failed_orders}
                        </p>
                    </div>
                </section>

                <section className="rounded-2xl border border-purple-500/20 bg-[#121222] p-4">
                    <h2 className="mb-3 text-base font-bold">
                        Pesanan Terbaru (50)
                    </h2>
                    <div className="overflow-x-auto">
                        <table className="w-full text-left">
                            <thead className="text-xs text-gray-400">
                                <tr>
                                    <th className="px-3 py-2">Invoice</th>
                                    <th className="px-3 py-2">Produk</th>
                                    <th className="px-3 py-2">Tujuan</th>
                                    <th className="px-3 py-2">Total</th>
                                    <th className="px-3 py-2">Bayar</th>
                                    <th className="px-3 py-2">Kirim</th>
                                    <th className="px-3 py-2">SN / Aksi</th>
                                </tr>
                            </thead>
                            <tbody>
                                {orders.length === 0 ? (
                                    <tr className="border-t border-white/10">
                                        <td
                                            colSpan={7}
                                            className="px-3 py-6 text-center text-xs text-gray-400"
                                        >
                                            Belum ada pesanan masuk.
                                        </td>
                                    </tr>
                                ) : (
                                    orders.map((order) => (
                                        <tr
                                            key={order.id}
                                            className="border-t border-white/10 text-xs"
                                        >
                                            <td className="px-3 py-2 font-mono">
                                                {order.invoice_number}
                                            </td>
                                            <td className="px-3 py-2">
                                                {order.game?.name} —{" "}
                                                {order.product?.name}
                                            </td>
                                            <td className="px-3 py-2">
                                                {order.game_user_id}{" "}
                                                {order.game_server_id}
                                            </td>
                                            <td className="px-3 py-2">
                                                Rp{" "}
                                                {order.total_amount.toLocaleString(
                                                    "id-ID",
                                                )}
                                            </td>
                                            <td className="px-3 py-2 uppercase text-cyan-300">
                                                {order.payment_status}
                                            </td>
                                            <td className="px-3 py-2 uppercase text-emerald-400">
                                                {order.fulfillment_status}
                                            </td>
                                            <td className="px-3 py-2">
                                                {order.payment_status ===
                                                    "paid" &&
                                                order.fulfillment_status ===
                                                    "failed" ? (
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            handleRetry(
                                                                order.id,
                                                            )
                                                        }
                                                        className="rounded-lg bg-amber-600 px-3 py-1 font-semibold text-white hover:bg-amber-500"
                                                    >
                                                        Retry
                                                    </button>
                                                ) : (
                                                    <span className="font-mono text-gray-300">
                                                        {order.supplier_sn ||
                                                            "-"}
                                                    </span>
                                                )}
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </section>

                <section className="rounded-2xl border border-purple-500/20 bg-[#121222] p-4">
                    <h2 className="mb-3 text-base font-bold">
                        Kelola Harga &amp; Produk
                    </h2>
                    <div className="overflow-x-auto">
                        <table className="w-full text-left">
                            <thead className="text-xs text-gray-400">
                                <tr>
                                    <th className="px-3 py-2">Game</th>
                                    <th className="px-3 py-2">SKU</th>
                                    <th className="px-3 py-2">Produk</th>
                                    <th className="px-3 py-2">Modal (Rp)</th>
                                    <th className="px-3 py-2">Jual (Rp)</th>
                                    <th className="px-3 py-2">Status</th>
                                    <th className="px-3 py-2">Aksi</th>
                                </tr>
                            </thead>
                            <tbody>
                                {products.map((product) => (
                                    <ProductRow
                                        key={product.id}
                                        product={product}
                                    />
                                ))}
                            </tbody>
                        </table>
                    </div>
                </section>

                <section className="rounded-2xl border border-purple-500/20 bg-[#121222] p-4">
                    <h2 className="mb-3 text-base font-bold">Kode Promo</h2>
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-xs">
                            <thead className="text-gray-400">
                                <tr>
                                    <th className="px-3 py-2">Kode</th>
                                    <th className="px-3 py-2">Diskon</th>
                                    <th className="px-3 py-2">Min. Beli</th>
                                    <th className="px-3 py-2">
                                        Terpakai / Kuota
                                    </th>
                                    <th className="px-3 py-2">Status</th>
                                </tr>
                            </thead>
                            <tbody>
                                {promos.map((promo) => (
                                    <tr
                                        key={promo.id}
                                        className="border-t border-white/10"
                                    >
                                        <td className="px-3 py-2 font-mono text-cyan-300">
                                            {promo.code}
                                        </td>
                                        <td className="px-3 py-2">
                                            {promo.discount_type === "percent"
                                                ? `${promo.discount_value}%`
                                                : `Rp ${promo.discount_value.toLocaleString("id-ID")}`}
                                        </td>
                                        <td className="px-3 py-2">
                                            Rp{" "}
                                            {promo.min_purchase.toLocaleString(
                                                "id-ID",
                                            )}
                                        </td>
                                        <td className="px-3 py-2">
                                            {promo.used_count} / {promo.quota}
                                        </td>
                                        <td className="px-3 py-2">
                                            {promo.is_active
                                                ? "Aktif"
                                                : "Nonaktif"}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </section>
            </main>
        </div>
    );
}
