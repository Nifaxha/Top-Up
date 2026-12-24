import { useState } from "react";
import { Trophy } from "lucide-react";

export interface DailyPoint {
    date: string;
    label: string;
    transactions: number;
    revenue: number;
}

export interface TopGameItem {
    game: string;
    orders: number;
    revenue: number;
}

export function TransactionsChart({ data }: { data: DailyPoint[] }) {
    const [hovered, setHovered] = useState<DailyPoint | null>(null);
    const maxCount = Math.max(1, ...data.map((d) => d.transactions));

    return (
        <div className="space-y-3">
            <div className="flex min-h-8 items-center justify-between gap-2">
                {hovered ? (
                    <div className="inline-flex flex-wrap items-center gap-2 rounded-xl border border-cyan-400/35 bg-cyan-500/10 px-3 py-1.5 text-xs tabular-nums">
                        <span className="font-bold text-cyan-300">
                            {hovered.label}
                        </span>
                        <span className="text-slate-300">
                            {hovered.transactions} transaksi
                        </span>
                        <span className="text-emerald-300">
                            Rp {hovered.revenue.toLocaleString("id-ID")}
                        </span>
                    </div>
                ) : (
                    <span className="text-xs text-slate-400">
                        Arahkan kursor / ketuk batang untuk melihat detail
                        harian
                    </span>
                )}
            </div>

            <div className="relative">
                <div className="pointer-events-none absolute inset-x-0 top-0 bottom-7 flex flex-col justify-between">
                    {[0, 1, 2, 3].map((line) => (
                        <div
                            key={line}
                            className="w-full border-t border-dashed border-white/8"
                        />
                    ))}
                </div>

                <div className="relative flex h-56 items-end gap-1.5 overflow-x-auto pb-2">
                    {data.map((point) => {
                        const heightPct = Math.max(
                            point.transactions > 0 ? 10 : 4,
                            Math.round((point.transactions / maxCount) * 100),
                        );
                        const isSelected = hovered?.date === point.date;

                        return (
                            <div
                                key={point.date}
                                className="flex min-w-[20px] flex-1 cursor-pointer flex-col items-center gap-1.5"
                                onMouseEnter={() => setHovered(point)}
                                onMouseLeave={() => setHovered(null)}
                                onClick={() => setHovered(point)}
                            >
                                <div className="flex h-44 w-full items-end">
                                    <div
                                        style={{ height: `${heightPct}%` }}
                                        className={`w-full rounded-t-lg transition-all duration-200 ${
                                            isSelected
                                                ? "bg-gradient-to-t from-violet-500 via-indigo-400 to-cyan-300 shadow-[0_0_20px_rgba(34,211,238,0.75)]"
                                                : "bg-gradient-to-t from-purple-700/80 via-indigo-500/80 to-cyan-400/90 hover:brightness-110"
                                        }`}
                                    />
                                </div>
                                <span className="text-[10px] text-slate-400 tabular-nums">
                                    {data.length > 14
                                        ? point.label.startsWith("0") ||
                                          Number(point.label.slice(0, 2)) %
                                              3 ===
                                              1
                                            ? point.label
                                            : ""
                                        : point.label}
                                </span>
                            </div>
                        );
                    })}
                </div>
            </div>
        </div>
    );
}

const RANK_STYLES = [
    "border-amber-400/50 bg-amber-500/20 text-amber-300",
    "border-cyan-400/45 bg-cyan-500/15 text-cyan-300",
    "border-purple-400/45 bg-purple-500/20 text-purple-300",
];

export function TopGamesChart({ items }: { items: TopGameItem[] }) {
    const maxOrders = Math.max(1, ...items.map((i) => i.orders));

    if (items.length === 0) {
        return (
            <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-white/10 py-10 text-center">
                <Trophy className="mb-2 h-6 w-6 text-slate-600" />
                <p className="text-xs text-slate-400">
                    Belum ada transaksi lunas.
                </p>
            </div>
        );
    }

    return (
        <div className="space-y-3.5">
            {items.map((item, index) => {
                const widthPct = Math.max(
                    8,
                    Math.round((item.orders / maxOrders) * 100),
                );
                const badgeClass =
                    RANK_STYLES[index] ??
                    "border-white/15 bg-white/5 text-slate-300";

                return (
                    <div key={item.game} className="space-y-1.5">
                        <div className="flex items-center justify-between gap-2 text-xs">
                            <div className="flex min-w-0 items-center gap-2">
                                <span
                                    className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md border text-[10px] font-bold ${badgeClass}`}
                                >
                                    {index + 1}
                                </span>
                                <span className="truncate font-semibold text-slate-100">
                                    {item.game}
                                </span>
                            </div>
                            <span className="shrink-0 text-cyan-300 tabular-nums">
                                {item.orders} order
                            </span>
                        </div>
                        <div className="flex items-center gap-2">
                            <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-white/8">
                                <div
                                    style={{ width: `${widthPct}%` }}
                                    className="h-full rounded-full bg-gradient-to-r from-purple-500 via-indigo-400 to-cyan-400 shadow-[0_0_12px_rgba(34,211,238,0.4)] transition-all duration-300"
                                />
                            </div>
                            <span className="shrink-0 text-[10px] text-slate-400 tabular-nums">
                                Rp {item.revenue.toLocaleString("id-ID")}
                            </span>
                        </div>
                    </div>
                );
            })}
        </div>
    );
}
