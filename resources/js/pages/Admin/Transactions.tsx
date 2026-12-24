import { useState, type FormEvent } from "react";
import { Link, router } from "@inertiajs/react";
import { Download, RefreshCw, Search, X } from "lucide-react";
import { toast } from "sonner";
import AdminLayout from "@/layouts/AdminLayout";

interface TransactionRow {
    id: number;
    invoice_number: string;
    created_at_wib: string;
    game_name: string;
    product_name: string;
    game_user_id: string;
    game_server_id: string;
    game_nickname: string;
    whatsapp_masked: string;
    payment_method: string;
    total_amount: number;
    payment_status: string;
    fulfillment_status: string;
    group_key: string | null;
}

interface TransactionDetail {
    id: number;
    invoice_number: string;
    created_at_wib: string;
    paid_at_wib: string | null;
    game_name: string;
    product_name: string;
    game_user_id: string;
    game_server_id: string;
    game_nickname: string;
    whatsapp_number: string;
    payment_method: string;
    product_price: number;
    payment_fee: number;
    discount_amount: number;
    total_amount: number;
    payment_status: string;
    fulfillment_status: string;
    supplier_sn: string | null;
    supplier_message: string | null;
    status_histories: Array<{
        id: number;
        payment_status: string;
        fulfillment_status: string;
        note: string | null;
        actor: string;
        created_at_wib: string;
    }>;
}

interface PaginationLink {
    url: string | null;
    label: string;
    active: boolean;
}

interface TransactionsProps {
    orders: {
        data: TransactionRow[];
        links: PaginationLink[];
        total: number;
    };
    filters: {
        q: string;
        date: string;
        date_from: string;
        date_to: string;
        group_by: "none" | "game" | "status" | "payment_method";
    };
    summary: {
        total_count: number;
        paid_count: number;
        total_revenue: number;
    };
    groupedSummary: Array<{ key: string; count: number; revenue: number }>;
}

export default function Transactions({
    orders,
    filters,
    summary,
    groupedSummary,
}: TransactionsProps) {
    const [form, setForm] = useState(filters);
    const [detail, setDetail] = useState<TransactionDetail | null>(null);
    const [loadingDetail, setLoadingDetail] = useState(false);

    const applyFilter = (e?: FormEvent) => {
        e?.preventDefault();
        router.get("/admin/transactions", form, {
            preserveState: true,
            preserveScroll: true,
        });
    };

    const resetFilter = () => {
        const empty = {
            q: "",
            date: "",
            date_from: "",
            date_to: "",
            group_by: "none" as const,
        };
        setForm(empty);
        router.get("/admin/transactions", empty);
    };

    const openDetail = async (orderId: number) => {
        setLoadingDetail(true);
        setDetail(null);
        try {
            const res = await fetch(`/admin/transactions/${orderId}`, {
                headers: { Accept: "application/json" },
            });
            if (!res.ok) throw new Error("Gagal memuat detail transaksi.");
            setDetail(await res.json());
        } catch {
            toast.error("Tidak dapat memuat detail transaksi.");
        } finally {
            setLoadingDetail(false);
        }
    };

    const exportParams = new URLSearchParams(
        Object.entries(form).filter(([, v]) => v !== ""),
    ).toString();
    const exportUrl = `/admin/transactions/export${exportParams ? `?${exportParams}` : ""}`;

    let lastGroup: string | null = null;

    return (
        <AdminLayout title="Transaksi">
            <div className="space-y-5">
                {/* Filter Bar */}
                <form
                    onSubmit={applyFilter}
                    className="grid gap-3 rounded-2xl border border-purple-500/20 bg-[#121226] p-4 sm:grid-cols-2 lg:grid-cols-6"
                >
                    <div className="relative lg:col-span-2">
                        <Search className="pointer-events-none absolute top-3 left-3 h-4 w-4 text-gray-400" />
                        <input
                            value={form.q}
                            onChange={(e) =>
                                setForm({ ...form, q: e.target.value })
                            }
                            placeholder="Cari invoice / User ID / WhatsApp..."
                            className="w-full rounded-xl border border-white/15 bg-black/40 py-2.5 pr-3 pl-9 text-xs"
                        />
                    </div>
                    <input
                        type="date"
                        value={form.date}
                        onChange={(e) =>
                            setForm({
                                ...form,
                                date: e.target.value,
                                date_from: "",
                                date_to: "",
                            })
                        }
                        title="Tanggal tertentu (WIB)"
                        className="rounded-xl border border-white/15 bg-black/40 px-3 py-2.5 text-xs"
                    />
                    <input
                        type="date"
                        value={form.date_from}
                        onChange={(e) =>
                            setForm({
                                ...form,
                                date_from: e.target.value,
                                date: "",
                            })
                        }
                        title="Dari tanggal (WIB)"
                        className="rounded-xl border border-white/15 bg-black/40 px-3 py-2.5 text-xs"
                    />
                    <input
                        type="date"
                        value={form.date_to}
                        onChange={(e) =>
                            setForm({
                                ...form,
                                date_to: e.target.value,
                                date: "",
                            })
                        }
                        title="Sampai tanggal (WIB)"
                        className="rounded-xl border border-white/15 bg-black/40 px-3 py-2.5 text-xs"
                    />
                    <select
                        value={form.group_by}
                        onChange={(e) =>
                            setForm({
                                ...form,
                                group_by: e.target
                                    .value as TransactionsProps["filters"]["group_by"],
                            })
                        }
                        className="rounded-xl border border-white/15 bg-black/40 px-3 py-2.5 text-xs"
                    >
                        <option value="none">Tanpa Grup</option>
                        <option value="game">Grup: Game</option>
                        <option value="status">Grup: Status</option>
                        <option value="payment_method">
                            Grup: Metode Bayar
                        </option>
                    </select>

                    <div className="flex flex-wrap gap-2 sm:col-span-2 lg:col-span-6">
                        <button
                            type="submit"
                            className="rounded-xl bg-purple-600 px-4 py-2 text-xs font-semibold hover:bg-purple-500"
                        >
                            Terapkan Filter
                        </button>
                        <button
                            type="button"
                            onClick={resetFilter}
                            className="rounded-xl border border-white/15 px-4 py-2 text-xs text-gray-300 hover:bg-white/5"
                        >
                            Reset
                        </button>
                        <a
                            href={exportUrl}
                            className="ml-auto inline-flex items-center gap-2 rounded-xl border border-cyan-500/40 bg-cyan-500/10 px-4 py-2 text-xs font-semibold text-cyan-300 hover:bg-cyan-500/20"
                        >
                            <Download className="h-3.5 w-3.5" />
                            Ekspor CSV
                        </a>
                    </div>
                </form>

                {/* Ringkasan Periode */}
                <div className="grid gap-3 sm:grid-cols-3">
                    <div className="rounded-2xl border border-purple-500/20 bg-[#121226] p-4">
                        <p className="text-xs text-gray-400">
                            Jumlah Transaksi (Periode)
                        </p>
                        <p className="mt-1 text-xl font-extrabold text-white">
                            {summary.total_count}
                        </p>
                    </div>
                    <div className="rounded-2xl border border-emerald-500/20 bg-[#121226] p-4">
                        <p className="text-xs text-gray-400">Transaksi Lunas</p>
                        <p className="mt-1 text-xl font-extrabold text-emerald-400">
                            {summary.paid_count}
                        </p>
                    </div>
                    <div className="rounded-2xl border border-cyan-500/20 bg-[#121226] p-4">
                        <p className="text-xs text-gray-400">
                            Total Pendapatan (Lunas)
                        </p>
                        <p className="mt-1 text-xl font-extrabold text-cyan-300">
                            Rp {summary.total_revenue.toLocaleString("id-ID")}
                        </p>
                    </div>
                </div>

                {/* Ringkasan Grup */}
                {groupedSummary.length > 0 && (
                    <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
                        {groupedSummary.map((g) => (
                            <div
                                key={g.key}
                                className="rounded-xl border border-purple-500/20 bg-[#101022] px-3 py-2.5 text-xs"
                            >
                                <p className="font-semibold text-cyan-300">
                                    {g.key}
                                </p>
                                <p className="text-gray-300">
                                    {g.count} transaksi • Rp{" "}
                                    {g.revenue.toLocaleString("id-ID")}
                                </p>
                            </div>
                        ))}
                    </div>
                )}

                {/* Tabel Transaksi */}
                <div className="overflow-x-auto rounded-2xl border border-purple-500/20 bg-[#121226]">
                    <table className="w-full min-w-[1050px] text-left text-xs">
                        <thead className="bg-black/30 text-gray-400">
                            <tr>
                                <th className="px-3 py-3">Invoice</th>
                                <th className="px-3 py-3">Tanggal (WIB)</th>
                                <th className="px-3 py-3">Game</th>
                                <th className="px-3 py-3">Nominal</th>
                                <th className="px-3 py-3">User ID</th>
                                <th className="px-3 py-3">Server ID</th>
                                <th className="px-3 py-3">Nickname</th>
                                <th className="px-3 py-3">WhatsApp</th>
                                <th className="px-3 py-3">Metode</th>
                                <th className="px-3 py-3">Total</th>
                                <th className="px-3 py-3">Status</th>
                            </tr>
                        </thead>
                        <tbody>
                            {orders.data.length === 0 ? (
                                <tr>
                                    <td
                                        colSpan={11}
                                        className="px-4 py-10 text-center text-gray-400"
                                    >
                                        Tidak ada transaksi yang cocok dengan
                                        filter.
                                    </td>
                                </tr>
                            ) : (
                                orders.data.map((row) => {
                                    const showGroupHeader =
                                        row.group_key !== null &&
                                        row.group_key !== lastGroup;
                                    lastGroup = row.group_key;

                                    return (
                                        <tr
                                            key={row.id}
                                            onClick={() => openDetail(row.id)}
                                            className="cursor-pointer border-t border-white/10 transition hover:bg-purple-500/10"
                                        >
                                            <td className="px-3 py-3 font-mono text-cyan-300">
                                                {showGroupHeader && (
                                                    <div className="mb-1 text-[10px] font-bold uppercase text-purple-300">
                                                        Grup: {row.group_key}
                                                    </div>
                                                )}
                                                {row.invoice_number}
                                            </td>
                                            <td className="px-3 py-3 whitespace-nowrap text-gray-300">
                                                {row.created_at_wib}
                                            </td>
                                            <td className="px-3 py-3">
                                                {row.game_name}
                                            </td>
                                            <td className="px-3 py-3">
                                                {row.product_name}
                                            </td>
                                            <td className="px-3 py-3 font-mono">
                                                {row.game_user_id}
                                            </td>
                                            <td className="px-3 py-3 font-mono">
                                                {row.game_server_id}
                                            </td>
                                            <td className="px-3 py-3">
                                                {row.game_nickname}
                                            </td>
                                            <td className="px-3 py-3 font-mono text-gray-300">
                                                {row.whatsapp_masked}
                                            </td>
                                            <td className="px-3 py-3">
                                                {row.payment_method}
                                            </td>
                                            <td className="px-3 py-3 whitespace-nowrap font-semibold">
                                                Rp{" "}
                                                {row.total_amount.toLocaleString(
                                                    "id-ID",
                                                )}
                                            </td>
                                            <td className="px-3 py-3 whitespace-nowrap">
                                                <span className="rounded bg-cyan-500/15 px-1.5 py-0.5 text-[10px] uppercase text-cyan-300">
                                                    {row.payment_status}
                                                </span>{" "}
                                                <span className="rounded bg-emerald-500/15 px-1.5 py-0.5 text-[10px] uppercase text-emerald-300">
                                                    {row.fulfillment_status}
                                                </span>
                                            </td>
                                        </tr>
                                    );
                                })
                            )}
                        </tbody>
                    </table>
                </div>

                {/* Pagination */}
                <div className="flex flex-wrap gap-1.5">
                    {orders.links.map((link, idx) =>
                        link.url ? (
                            <Link
                                key={idx}
                                href={link.url}
                                preserveScroll
                                className={`rounded-lg border px-3 py-1.5 text-xs ${
                                    link.active
                                        ? "border-cyan-400 bg-purple-600/40 text-white"
                                        : "border-white/15 text-gray-300 hover:bg-white/5"
                                }`}
                                dangerouslySetInnerHTML={{ __html: link.label }}
                            />
                        ) : (
                            <span
                                key={idx}
                                className="rounded-lg border border-white/10 px-3 py-1.5 text-xs text-gray-500"
                                dangerouslySetInnerHTML={{ __html: link.label }}
                            />
                        ),
                    )}
                </div>
            </div>

            {/* Detail Drawer (nomor WA penuh hanya tampil di sini) */}
            {(loadingDetail || detail) && (
                <div className="fixed inset-0 z-50 flex justify-end">
                    <div
                        className="fixed inset-0 bg-black/70"
                        onClick={() => {
                            setDetail(null);
                            setLoadingDetail(false);
                        }}
                    />
                    <aside className="relative z-10 h-full w-full max-w-md overflow-y-auto border-l border-purple-500/30 bg-[#0e0d22] p-5 text-sm shadow-2xl">
                        <div className="mb-4 flex items-center justify-between border-b border-white/10 pb-3">
                            <h2 className="font-bold text-white">
                                Detail Transaksi
                            </h2>
                            <button
                                type="button"
                                onClick={() => setDetail(null)}
                                className="rounded-lg p-1 text-gray-400 hover:bg-white/10"
                            >
                                <X className="h-5 w-5" />
                            </button>
                        </div>

                        {loadingDetail ? (
                            <div className="space-y-3">
                                <div className="h-6 animate-pulse rounded bg-white/10" />
                                <div className="h-24 animate-pulse rounded bg-white/10" />
                                <div className="h-40 animate-pulse rounded bg-white/10" />
                            </div>
                        ) : detail ? (
                            <div className="space-y-4 text-xs">
                                <div className="space-y-1.5 rounded-xl bg-black/30 p-3">
                                    <p>
                                        <span className="text-gray-400">
                                            Invoice:
                                        </span>{" "}
                                        <strong className="font-mono text-cyan-300">
                                            {detail.invoice_number}
                                        </strong>
                                    </p>
                                    <p>
                                        <span className="text-gray-400">
                                            Dibuat:
                                        </span>{" "}
                                        {detail.created_at_wib}
                                    </p>
                                    {detail.paid_at_wib && (
                                        <p>
                                            <span className="text-gray-400">
                                                Lunas:
                                            </span>{" "}
                                            {detail.paid_at_wib}
                                        </p>
                                    )}
                                    <p>
                                        <span className="text-gray-400">
                                            Produk:
                                        </span>{" "}
                                        {detail.game_name} —{" "}
                                        {detail.product_name}
                                    </p>
                                    <p>
                                        <span className="text-gray-400">
                                            Akun Tujuan:
                                        </span>{" "}
                                        {detail.game_user_id} /{" "}
                                        {detail.game_server_id} (
                                        {detail.game_nickname})
                                    </p>
                                    <p>
                                        <span className="text-gray-400">
                                            WhatsApp Penuh:
                                        </span>{" "}
                                        <strong className="font-mono text-emerald-300">
                                            {detail.whatsapp_number}
                                        </strong>
                                    </p>
                                    <p>
                                        <span className="text-gray-400">
                                            Total:
                                        </span>{" "}
                                        <strong>
                                            Rp{" "}
                                            {detail.total_amount.toLocaleString(
                                                "id-ID",
                                            )}
                                        </strong>
                                    </p>
                                    {detail.supplier_sn && (
                                        <p>
                                            <span className="text-gray-400">
                                                SN:
                                            </span>{" "}
                                            <code className="text-cyan-300">
                                                {detail.supplier_sn}
                                            </code>
                                        </p>
                                    )}
                                </div>

                                {detail.payment_status === "paid" &&
                                    detail.fulfillment_status === "failed" && (
                                        <button
                                            type="button"
                                            onClick={() =>
                                                router.post(
                                                    `/admin/orders/${detail.id}/retry`,
                                                )
                                            }
                                            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-amber-600 py-2.5 font-semibold text-white hover:bg-amber-500"
                                        >
                                            <RefreshCw className="h-4 w-4" />
                                            Retry Pengiriman
                                        </button>
                                    )}

                                <div>
                                    <h3 className="mb-2 font-bold text-gray-200">
                                        Riwayat Status
                                    </h3>
                                    <div className="space-y-2 border-l border-purple-500/40 pl-3">
                                        {detail.status_histories.length ===
                                        0 ? (
                                            <p className="text-gray-400">
                                                Belum ada riwayat tercatat.
                                            </p>
                                        ) : (
                                            detail.status_histories.map((h) => (
                                                <div
                                                    key={h.id}
                                                    className="rounded-lg bg-white/5 p-2.5"
                                                >
                                                    <p className="font-semibold text-cyan-300">
                                                        {h.payment_status.toUpperCase()}{" "}
                                                        /{" "}
                                                        {h.fulfillment_status.toUpperCase()}
                                                    </p>
                                                    {h.note && (
                                                        <p className="mt-0.5 text-gray-200">
                                                            {h.note}
                                                        </p>
                                                    )}
                                                    <p className="mt-1 text-[10px] text-gray-400">
                                                        {h.created_at_wib} •{" "}
                                                        {h.actor}
                                                    </p>
                                                </div>
                                            ))
                                        )}
                                    </div>
                                </div>
                            </div>
                        ) : null}
                    </aside>
                </div>
            )}
        </AdminLayout>
    );
}
