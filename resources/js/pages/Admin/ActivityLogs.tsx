import type { FormEvent } from "react";
import { useState } from "react";
import { Link, router } from "@inertiajs/react";
import AdminLayout from "@/layouts/AdminLayout";

interface LogRow {
    id: number;
    action: string;
    description: string;
    actor: string;
    ip_address: string;
    properties: Record<string, unknown> | null;
    created_at_wib: string;
}

export default function ActivityLogs({
    logs,
    actions,
    filters,
}: {
    logs: {
        data: LogRow[];
        links: Array<{ url: string | null; label: string; active: boolean }>;
    };
    actions: string[];
    filters: { action: string; q: string };
}) {
    const [q, setQ] = useState(filters.q);
    const [action, setAction] = useState(filters.action);

    const submit = (e: FormEvent) => {
        e.preventDefault();
        router.get("/admin/logs", { q, action }, { preserveState: true });
    };

    return (
        <AdminLayout title="Log Aktivitas (Developer)">
            <div className="space-y-4">
                <form
                    onSubmit={submit}
                    className="flex flex-wrap gap-2 rounded-2xl border border-purple-500/20 bg-[#121226] p-4"
                >
                    <input
                        value={q}
                        onChange={(e) => setQ(e.target.value)}
                        placeholder="Cari deskripsi log..."
                        className="min-w-[200px] flex-1 rounded-xl border border-white/15 bg-black/40 px-3 py-2 text-xs"
                    />
                    <select
                        value={action}
                        onChange={(e) => setAction(e.target.value)}
                        className="rounded-xl border border-white/15 bg-black/40 px-3 py-2 text-xs"
                    >
                        <option value="">Semua Aksi</option>
                        {actions.map((a) => (
                            <option key={a} value={a}>
                                {a}
                            </option>
                        ))}
                    </select>
                    <button
                        type="submit"
                        className="rounded-xl bg-purple-600 px-4 py-2 text-xs font-semibold hover:bg-purple-500"
                    >
                        Filter
                    </button>
                </form>

                <div className="overflow-x-auto rounded-2xl border border-purple-500/20 bg-[#121226]">
                    <table className="w-full min-w-[780px] text-left text-xs">
                        <thead className="bg-black/30 text-gray-400">
                            <tr>
                                <th className="px-3 py-3">Waktu (WIB)</th>
                                <th className="px-3 py-3">Aksi</th>
                                <th className="px-3 py-3">Pelaku</th>
                                <th className="px-3 py-3">Deskripsi</th>
                                <th className="px-3 py-3">IP</th>
                            </tr>
                        </thead>
                        <tbody>
                            {logs.data.map((log) => (
                                <tr
                                    key={log.id}
                                    className="border-t border-white/10"
                                >
                                    <td className="px-3 py-2.5 whitespace-nowrap text-gray-400">
                                        {log.created_at_wib}
                                    </td>
                                    <td className="px-3 py-2.5 font-mono text-cyan-300">
                                        {log.action}
                                    </td>
                                    <td className="px-3 py-2.5">{log.actor}</td>
                                    <td className="px-3 py-2.5">
                                        {log.description}
                                    </td>
                                    <td className="px-3 py-2.5 font-mono text-gray-400">
                                        {log.ip_address}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                <div className="flex flex-wrap gap-1.5">
                    {logs.links.map((link, i) =>
                        link.url ? (
                            <Link
                                key={i}
                                href={link.url}
                                className={`rounded-lg border px-3 py-1.5 text-xs ${
                                    link.active
                                        ? "border-cyan-400 bg-purple-600/40 text-white"
                                        : "border-white/15 text-gray-300 hover:bg-white/5"
                                }`}
                                dangerouslySetInnerHTML={{ __html: link.label }}
                            />
                        ) : (
                            <span
                                key={i}
                                className="rounded-lg border border-white/10 px-3 py-1.5 text-xs text-gray-500"
                                dangerouslySetInnerHTML={{ __html: link.label }}
                            />
                        ),
                    )}
                </div>
            </div>
        </AdminLayout>
    );
}
