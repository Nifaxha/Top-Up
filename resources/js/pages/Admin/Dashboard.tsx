import { Link, router } from "@inertiajs/react";
import {
    AlertTriangle,
    ArrowUpRight,
    Clock,
    Gamepad2,
    Receipt,
    TrendingUp,
    Wallet,
} from "lucide-react";
import AdminLayout from "@/layouts/AdminLayout";
import {
    TopGamesChart,
    TransactionsChart,
    type DailyPoint,
    type TopGameItem,
} from "@/components/AdminCharts";

interface DashboardProps {
    range: number;
    stats: {
        transactions_today: number;
        revenue_today: number;
        revenue_total: number;
        pending_orders: number;
        failed_orders: number;
    };
    chartData: DailyPoint[];
    topGames: TopGameItem[];
}

export default function Dashboard({
    range,
    stats,
    chartData,
    topGames,
}: DashboardProps) {
    const changeRange = (next: 7 | 30) => {
        router.get(
            "/admin",
            { range: next },
            { preserveState: true, preserveScroll: true },
        );
    };

    return (
        <AdminLayout title="Dashboard">
            <div className="space-y-6">
                {/* Banner & Aksi Cepat */}
                <section className="glass-panel flex flex-col justify-between gap-4 rounded-3xl p-5 sm:flex-row sm:items-center sm:p-6">
                    <div>
                        <p className="text-[11px] font-bold tracking-[0.18em] text-cyan-300 uppercase">
                            Ringkasan Operasional
                        </p>
                        <h2 className="mt-1 text-xl font-extrabold text-white sm:text-2xl">
                            Panel Admin HarisPoP
                        </h2>
                        <p className="mt-1 text-xs text-slate-400">
                            Pantau transaksi harian, omzet lunas, dan performa
                            game secara real-time (WIB).
                        </p>
                    </div>
                    <div className="flex flex-wrap gap-2.5">
                        <Link
                            href="/admin/transactions"
                            className="btn-neon-primary px-4 py-2 text-xs"
                        >
                            <Receipt className="h-4 w-4" />
                            <span>Transaksi</span>
                        </Link>
                        <Link
                            href="/admin/products"
                            className="btn-neon-secondary px-4 py-2 text-xs"
                        >
                            <Gamepad2 className="h-4 w-4" />
                            <span>Kelola Produk</span>
                        </Link>
                    </div>
                </section>

                {/* Kartu Ringkasan KPI */}
                <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    <div className="kpi-card relative overflow-hidden rounded-2xl p-5">
                        <div className="absolute inset-x-0 top-0 h-0.5 bg-gradient-to-r from-purple-500 to-indigo-400" />
                        <div className="flex items-start justify-between">
                            <div>
                                <p className="text-xs font-medium text-slate-400">
                                    Transaksi Hari Ini
                                </p>
                                <p className="mt-2 text-2xl font-extrabold text-white tabular-nums">
                                    {stats.transactions_today}
                                </p>
                            </div>
                            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-purple-400/30 bg-purple-500/15 text-purple-300">
                                <Receipt className="h-5 w-5" />
                            </div>
                        </div>
                        <p className="mt-2 text-[11px] text-slate-400">
                            Periode hari ini (WIB)
                        </p>
                    </div>

                    <div className="kpi-card relative overflow-hidden rounded-2xl p-5">
                        <div className="absolute inset-x-0 top-0 h-0.5 bg-gradient-to-r from-cyan-400 to-blue-500" />
                        <div className="flex items-start justify-between">
                            <div className="min-w-0">
                                <p className="text-xs font-medium text-slate-400">
                                    Pendapatan Hari Ini
                                </p>
                                <p className="mt-2 truncate text-2xl font-extrabold text-cyan-300 tabular-nums">
                                    Rp{" "}
                                    {stats.revenue_today.toLocaleString(
                                        "id-ID",
                                    )}
                                </p>
                            </div>
                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-cyan-400/30 bg-cyan-500/15 text-cyan-300">
                                <Wallet className="h-5 w-5" />
                            </div>
                        </div>
                        <p className="mt-2 text-[11px] text-slate-400 tabular-nums">
                            Total lunas: Rp{" "}
                            {stats.revenue_total.toLocaleString("id-ID")}
                        </p>
                    </div>

                    <div className="kpi-card relative overflow-hidden rounded-2xl p-5">
                        <div className="absolute inset-x-0 top-0 h-0.5 bg-gradient-to-r from-amber-400 to-orange-500" />
                        <div className="flex items-start justify-between">
                            <div>
                                <p className="text-xs font-medium text-slate-400">
                                    Pending Pembayaran
                                </p>
                                <p className="mt-2 text-2xl font-extrabold text-amber-300 tabular-nums">
                                    {stats.pending_orders}
                                </p>
                            </div>
                            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-amber-400/30 bg-amber-500/15 text-amber-300">
                                <Clock className="h-5 w-5" />
                            </div>
                        </div>
                        <p className="mt-2 text-[11px] text-slate-400">
                            Menunggu pembayaran
                        </p>
                    </div>

                    <div className="kpi-card relative overflow-hidden rounded-2xl p-5">
                        <div className="absolute inset-x-0 top-0 h-0.5 bg-gradient-to-r from-rose-500 to-pink-500" />
                        <div className="flex items-start justify-between">
                            <div>
                                <p className="text-xs font-medium text-slate-400">
                                    Gagal Kirim
                                </p>
                                <p className="mt-2 text-2xl font-extrabold text-rose-400 tabular-nums">
                                    {stats.failed_orders}
                                </p>
                            </div>
                            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-rose-400/30 bg-rose-500/15 text-rose-300">
                                <AlertTriangle className="h-5 w-5" />
                            </div>
                        </div>
                        <p className="mt-2 text-[11px] text-slate-400">
                            Perlu cek &amp; retry
                        </p>
                    </div>
                </section>

                {/* Grafik & Game Terlaris */}
                <section className="grid gap-6 lg:grid-cols-3">
                    <div className="glass-panel rounded-2xl p-5 lg:col-span-2">
                        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                            <div className="flex items-center gap-2">
                                <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-indigo-400/30 bg-indigo-500/15 text-indigo-300">
                                    <TrendingUp className="h-4 w-4" />
                                </span>
                                <h3 className="text-sm font-bold text-white">
                                    Grafik Transaksi
                                </h3>
                            </div>
                            <div className="flex gap-1 rounded-xl border border-white/10 bg-black/35 p-1 text-xs">
                                <button
                                    type="button"
                                    onClick={() => changeRange(7)}
                                    className={`rounded-lg px-3.5 py-1.5 font-semibold transition ${
                                        range === 7
                                            ? "bg-gradient-to-r from-purple-600 to-cyan-500 text-white shadow-[0_0_14px_rgba(99,102,241,0.5)]"
                                            : "text-slate-400 hover:text-white"
                                    }`}
                                >
                                    7 Hari
                                </button>
                                <button
                                    type="button"
                                    onClick={() => changeRange(30)}
                                    className={`rounded-lg px-3.5 py-1.5 font-semibold transition ${
                                        range === 30
                                            ? "bg-gradient-to-r from-purple-600 to-cyan-500 text-white shadow-[0_0_14px_rgba(99,102,241,0.5)]"
                                            : "text-slate-400 hover:text-white"
                                    }`}
                                >
                                    30 Hari
                                </button>
                            </div>
                        </div>
                        <TransactionsChart data={chartData} />
                    </div>

                    <div className="glass-panel flex flex-col rounded-2xl p-5">
                        <h3 className="mb-4 text-sm font-bold text-white">
                            Game Terlaris
                        </h3>
                        <div className="flex-1">
                            <TopGamesChart items={topGames} />
                        </div>
                        <Link
                            href="/admin/transactions"
                            className="btn-neon-secondary mt-5 w-full py-2 text-xs"
                        >
                            <span>Lihat semua transaksi</span>
                            <ArrowUpRight className="h-3.5 w-3.5" />
                        </Link>
                    </div>
                </section>
            </div>
        </AdminLayout>
    );
}
