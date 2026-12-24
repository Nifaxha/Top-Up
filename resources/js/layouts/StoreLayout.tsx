import { useEffect, useState, type ReactNode } from "react";
import { Link, router, usePage } from "@inertiajs/react";
import { HelpCircle, ReceiptText, ShieldCheck, Sparkles } from "lucide-react";
import { Toaster, toast } from "sonner";

interface AuthUser {
    role?: string;
}

export default function StoreLayout({ children }: { children: ReactNode }) {
    const [loading, setLoading] = useState(false);
    const { props } = usePage<{
        auth?: { user?: AuthUser | null };
        flash?: { success?: string; error?: string };
    }>();

    const userRole = props.auth?.user?.role;
    const isAdminSession = userRole === "admin" || userRole === "developer";

    useEffect(() => {
        const unbindStart = router.on("start", () => setLoading(true));
        const unbindFinish = router.on("finish", () => setLoading(false));

        return () => {
            unbindStart();
            unbindFinish();
        };
    }, []);

    useEffect(() => {
        if (props.flash?.success) toast.success(props.flash.success);
        if (props.flash?.error) toast.error(props.flash.error);
    }, [props.flash?.success, props.flash?.error]);

    return (
        <div className="harispop-bg flex min-h-screen flex-col text-gray-100">
            <Toaster position="top-right" theme="dark" richColors />

            <header className="sticky top-0 z-40 border-b border-purple-500/20 bg-[#070816]/85 backdrop-blur-md">
                <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-4 py-3">
                    <Link
                        href="/"
                        className="group flex items-center gap-2.5 text-lg font-extrabold tracking-wide text-white"
                    >
                        <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-purple-600 via-indigo-500 to-cyan-400 shadow-[0_0_20px_rgba(99,102,241,0.5)] transition group-hover:scale-105">
                            <Sparkles className="h-4 w-4 text-white" />
                        </span>
                        <span>
                            <span className="bg-gradient-to-r from-purple-300 to-indigo-300 bg-clip-text text-transparent">
                                Haris
                            </span>
                            <span className="bg-gradient-to-r from-cyan-300 to-blue-400 bg-clip-text text-transparent">
                                PoP
                            </span>
                        </span>
                    </Link>

                    <nav
                        className="flex items-center gap-2 text-xs sm:gap-2.5 sm:text-sm"
                        aria-label="Navigasi Toko"
                    >
                        <Link
                            href="/cek-transaksi"
                            className="btn-neon-secondary px-3 py-2"
                        >
                            <ReceiptText className="h-4 w-4" />
                            <span className="hidden sm:inline">
                                Cek Transaksi
                            </span>
                        </Link>
                        <Link
                            href="/bantuan"
                            className="btn-neon-ghost px-3 py-2"
                        >
                            <HelpCircle className="h-4 w-4" />
                            <span className="hidden sm:inline">Bantuan</span>
                        </Link>
                        <Link
                            href="/admin"
                            title={
                                isAdminSession
                                    ? "Buka Dashboard Admin"
                                    : "Masuk ke halaman Admin"
                            }
                            className="btn-neon-primary px-3.5 py-2"
                        >
                            <ShieldCheck className="h-4 w-4" />
                            <span>Admin</span>
                            {isAdminSession && (
                                <span
                                    className="h-2 w-2 rounded-full bg-emerald-300 shadow-[0_0_8px_#6ee7b7]"
                                    aria-label="Sesi admin aktif"
                                />
                            )}
                        </Link>
                    </nav>
                </div>
            </header>

            <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-6">
                {loading ? (
                    <div
                        className="space-y-4"
                        aria-busy="true"
                        aria-label="Memuat halaman"
                    >
                        <div className="h-32 animate-pulse rounded-3xl bg-white/5" />
                        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
                            {Array.from({ length: 6 }).map((_, idx) => (
                                <div
                                    key={idx}
                                    className="h-36 animate-pulse rounded-2xl bg-white/5"
                                />
                            ))}
                        </div>
                    </div>
                ) : (
                    <div className="animate-page-in">{children}</div>
                )}
            </main>

            <footer className="border-t border-purple-500/15 bg-[#060713]/70 py-6 text-center text-xs text-gray-400">
                <div className="mb-2 flex flex-wrap justify-center gap-4">
                    <Link
                        href="/bantuan"
                        className="transition hover:text-cyan-300"
                    >
                        Bantuan
                    </Link>
                    <Link
                        href="/syarat-ketentuan"
                        className="transition hover:text-cyan-300"
                    >
                        Syarat &amp; Ketentuan
                    </Link>
                    <Link
                        href="/kebijakan-privasi"
                        className="transition hover:text-cyan-300"
                    >
                        Privasi
                    </Link>
                    <Link
                        href="/kebijakan-refund"
                        className="transition hover:text-cyan-300"
                    >
                        Refund
                    </Link>
                    <Link
                        href="/admin"
                        className="transition hover:text-purple-300"
                    >
                        Admin
                    </Link>
                </div>
                <p>© 2026 HarisPoP • Top up cepat tanpa wajib daftar akun</p>
            </footer>
        </div>
    );
}
