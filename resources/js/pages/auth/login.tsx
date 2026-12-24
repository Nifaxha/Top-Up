import { useState, type FormEvent } from "react";
import { Head, Link, useForm } from "@inertiajs/react";
import { ArrowLeft, Eye, EyeOff, Lock, Mail, ShieldCheck } from "lucide-react";

interface LoginProps {
    status?: string;
    canResetPassword?: boolean;
}

export default function Login({ status, canResetPassword = true }: LoginProps) {
    const [showPassword, setShowPassword] = useState(false);
    const form = useForm({
        email: "",
        password: "",
        remember: false,
    });

    const submit = (e: FormEvent) => {
        e.preventDefault();
        form.post("/login", {
            onFinish: () => form.reset("password"),
        });
    };

    return (
        <div className="harispop-bg flex min-h-screen flex-col items-center justify-center px-4 py-10 text-gray-100">
            <Head title="Admin — HarisPoP" />

            <div className="w-full max-w-md animate-page-in space-y-5">
                <Link
                    href="/"
                    className="btn-neon-ghost inline-flex px-3.5 py-2 text-xs"
                >
                    <ArrowLeft className="h-3.5 w-3.5" />
                    Kembali ke Toko
                </Link>

                <div className="glass-panel rounded-3xl p-6 sm:p-8">
                    <div className="mb-6 flex flex-col items-center text-center">
                        <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-purple-600 via-indigo-500 to-cyan-400 shadow-[0_0_28px_rgba(99,102,241,0.55)]">
                            <ShieldCheck className="h-7 w-7 text-white" />
                        </div>
                        <span className="mb-1 rounded-full border border-cyan-400/35 bg-cyan-500/10 px-3 py-0.5 text-[10px] font-bold tracking-[0.18em] text-cyan-300 uppercase">
                            HarisPoP Control Panel
                        </span>
                        <h1 className="text-2xl font-extrabold tracking-tight text-white">
                            Admin
                        </h1>
                        <p className="mt-1 text-xs text-gray-400">
                            Masuk khusus role admin &amp; developer (wajib 2FA)
                        </p>
                    </div>

                    {status && (
                        <div className="mb-4 rounded-xl border border-emerald-500/35 bg-emerald-500/10 px-3.5 py-2.5 text-xs text-emerald-300">
                            {status}
                        </div>
                    )}

                    <form onSubmit={submit} className="space-y-4">
                        <div className="space-y-1.5">
                            <label
                                htmlFor="email"
                                className="block text-xs font-medium text-gray-300"
                            >
                                Email
                            </label>
                            <div className="relative">
                                <Mail className="pointer-events-none absolute top-3 left-3.5 h-4 w-4 text-gray-400" />
                                <input
                                    id="email"
                                    type="email"
                                    autoComplete="email"
                                    autoFocus
                                    required
                                    value={form.data.email}
                                    onChange={(e) =>
                                        form.setData("email", e.target.value)
                                    }
                                    placeholder="admin@harispop.id"
                                    className="w-full rounded-xl border border-purple-500/25 bg-[#080a1c]/80 py-2.5 pr-3.5 pl-10 text-sm text-white placeholder-gray-500 transition outline-none focus:border-cyan-400/80 focus:shadow-[0_0_0_3px_rgba(34,211,238,0.18)]"
                                />
                            </div>
                            {form.errors.email && (
                                <p className="text-xs text-rose-400">
                                    {form.errors.email}
                                </p>
                            )}
                        </div>

                        <div className="space-y-1.5">
                            <div className="flex items-center justify-between">
                                <label
                                    htmlFor="password"
                                    className="block text-xs font-medium text-gray-300"
                                >
                                    Password
                                </label>
                                {canResetPassword && (
                                    <Link
                                        href="/forgot-password"
                                        className="text-xs text-cyan-400 transition hover:text-cyan-300 hover:underline"
                                    >
                                        Lupa password?
                                    </Link>
                                )}
                            </div>
                            <div className="relative">
                                <Lock className="pointer-events-none absolute top-3 left-3.5 h-4 w-4 text-gray-400" />
                                <input
                                    id="password"
                                    type={showPassword ? "text" : "password"}
                                    autoComplete="current-password"
                                    required
                                    value={form.data.password}
                                    onChange={(e) =>
                                        form.setData("password", e.target.value)
                                    }
                                    placeholder="••••••••••"
                                    className="w-full rounded-xl border border-purple-500/25 bg-[#080a1c]/80 py-2.5 pr-10 pl-10 text-sm text-white placeholder-gray-500 transition outline-none focus:border-cyan-400/80 focus:shadow-[0_0_0_3px_rgba(34,211,238,0.18)]"
                                />
                                <button
                                    type="button"
                                    onClick={() =>
                                        setShowPassword(!showPassword)
                                    }
                                    aria-label={
                                        showPassword
                                            ? "Sembunyikan password"
                                            : "Tampilkan password"
                                    }
                                    className="absolute top-2.5 right-3 rounded-md p-0.5 text-gray-400 transition hover:text-cyan-300"
                                >
                                    {showPassword ? (
                                        <EyeOff className="h-4 w-4" />
                                    ) : (
                                        <Eye className="h-4 w-4" />
                                    )}
                                </button>
                            </div>
                            {form.errors.password && (
                                <p className="text-xs text-rose-400">
                                    {form.errors.password}
                                </p>
                            )}
                        </div>

                        <label className="flex cursor-pointer items-center gap-2 text-xs text-gray-300 select-none">
                            <input
                                type="checkbox"
                                checked={form.data.remember}
                                onChange={(e) =>
                                    form.setData("remember", e.target.checked)
                                }
                                className="h-4 w-4 rounded border-purple-500/40 bg-[#080a1c] accent-indigo-500"
                            />
                            Ingat perangkat ini
                        </label>

                        <button
                            type="submit"
                            disabled={form.processing}
                            className="btn-neon-primary w-full py-2.5 text-sm"
                        >
                            {form.processing
                                ? "Memverifikasi..."
                                : "Masuk ke Admin"}
                        </button>
                    </form>
                </div>

                <p className="text-center text-[11px] text-gray-500">
                    Registrasi publik dimatikan • Akun dibuat melalui Artisan
                    atau Developer
                </p>
            </div>
        </div>
    );
}
