import type { FormEvent } from "react";
import { router, useForm } from "@inertiajs/react";
import AdminLayout from "@/layouts/AdminLayout";

interface AccountRow {
    id: number;
    name: string;
    email: string;
    role: "user" | "admin" | "developer";
    is_active: boolean;
    two_factor_enabled: boolean;
    last_login_wib: string | null;
}

export default function Accounts({ accounts }: { accounts: AccountRow[] }) {
    const form = useForm({
        name: "",
        email: "",
        role: "admin" as "admin" | "developer",
        password: "",
    });

    const submit = (e: FormEvent) => {
        e.preventDefault();
        form.post("/admin/accounts", { onSuccess: () => form.reset() });
    };

    const toggleActive = (acc: AccountRow) => {
        router.patch(`/admin/accounts/${acc.id}`, {
            name: acc.name,
            role: acc.role,
            is_active: !acc.is_active,
        });
    };

    const removeAccount = (acc: AccountRow) => {
        if (confirm(`Hapus akun ${acc.email}?`)) {
            router.delete(`/admin/accounts/${acc.id}`);
        }
    };

    return (
        <AdminLayout title="Akun (Developer)">
            <div className="space-y-6">
                <form
                    onSubmit={submit}
                    className="grid gap-3 rounded-2xl border border-purple-500/20 bg-[#121226] p-4 sm:grid-cols-2 lg:grid-cols-5"
                >
                    <input
                        value={form.data.name}
                        onChange={(e) => form.setData("name", e.target.value)}
                        placeholder="Nama lengkap"
                        className="rounded-xl border border-white/15 bg-black/40 px-3 py-2 text-xs"
                    />
                    <input
                        type="email"
                        value={form.data.email}
                        onChange={(e) => form.setData("email", e.target.value)}
                        placeholder="Email"
                        className="rounded-xl border border-white/15 bg-black/40 px-3 py-2 text-xs"
                    />
                    <select
                        value={form.data.role}
                        onChange={(e) =>
                            form.setData(
                                "role",
                                e.target.value as "admin" | "developer",
                            )
                        }
                        className="rounded-xl border border-white/15 bg-black/40 px-3 py-2 text-xs"
                    >
                        <option value="admin">Admin</option>
                        <option value="developer">Developer</option>
                    </select>
                    <input
                        type="password"
                        value={form.data.password}
                        onChange={(e) =>
                            form.setData("password", e.target.value)
                        }
                        placeholder="Password (min. 10)"
                        className="rounded-xl border border-white/15 bg-black/40 px-3 py-2 text-xs"
                    />
                    <button
                        type="submit"
                        disabled={form.processing}
                        className="rounded-xl bg-cyan-600 px-4 py-2 text-xs font-semibold hover:bg-cyan-500"
                    >
                        Buat Akun
                    </button>
                </form>

                <div className="overflow-x-auto rounded-2xl border border-purple-500/20 bg-[#121226]">
                    <table className="w-full text-left text-xs">
                        <thead className="bg-black/30 text-gray-400">
                            <tr>
                                <th className="px-3 py-3">Nama</th>
                                <th className="px-3 py-3">Email</th>
                                <th className="px-3 py-3">Role</th>
                                <th className="px-3 py-3">2FA</th>
                                <th className="px-3 py-3">Login Terakhir</th>
                                <th className="px-3 py-3">Status</th>
                                <th className="px-3 py-3">Aksi</th>
                            </tr>
                        </thead>
                        <tbody>
                            {accounts.map((acc) => (
                                <tr
                                    key={acc.id}
                                    className="border-t border-white/10"
                                >
                                    <td className="px-3 py-3">{acc.name}</td>
                                    <td className="px-3 py-3 font-mono text-gray-300">
                                        {acc.email}
                                    </td>
                                    <td className="px-3 py-3 uppercase text-cyan-300">
                                        {acc.role}
                                    </td>
                                    <td className="px-3 py-3">
                                        <span
                                            className={
                                                acc.two_factor_enabled
                                                    ? "text-emerald-400"
                                                    : "text-amber-300"
                                            }
                                        >
                                            {acc.two_factor_enabled
                                                ? "Aktif"
                                                : "Belum"}
                                        </span>
                                    </td>
                                    <td className="px-3 py-3 text-gray-400">
                                        {acc.last_login_wib || "-"}
                                    </td>
                                    <td className="px-3 py-3">
                                        {acc.is_active ? "Aktif" : "Nonaktif"}
                                    </td>
                                    <td className="px-3 py-3 space-x-2">
                                        <button
                                            type="button"
                                            onClick={() => toggleActive(acc)}
                                            className="rounded border border-white/15 px-2.5 py-1 hover:bg-white/10"
                                        >
                                            {acc.is_active
                                                ? "Nonaktifkan"
                                                : "Aktifkan"}
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => removeAccount(acc)}
                                            className="rounded border border-rose-500/40 px-2.5 py-1 text-rose-300 hover:bg-rose-500/15"
                                        >
                                            Hapus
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
    