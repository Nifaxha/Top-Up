import { useEffect, useState, type MouseEvent, type ReactNode } from "react";
import { Link, router, usePage } from "@inertiajs/react";
import {
    ArrowUp,
    HelpCircle,
    Menu,
    ReceiptText,
    ShieldCheck,
    Sparkles,
    X,
} from "lucide-react";
import { Toaster, toast } from "sonner";
import BackButton from "@/components/BackButton";

interface AuthUser {
    role?: string;
}

const SECTION_LINKS = [
    { id: "beranda", label: "Beranda" },
    { id: "katalog", label: "Katalog" },
    { id: "promo", label: "Promo" },
    { id: "cara-topup", label: "Cara Top Up" },
    { id: "faq", label: "FAQ" },
] as const;

export default function StoreLayout({ children }: { children: ReactNode }) {
    const [loading, setLoading] = useState(false);
    const [mobileNavOpen, setMobileNavOpen] = useState(false);
    const [scrollProgress, setScrollProgress] = useState(0);
    const [showBackTop, setShowBackTop] = useState(false);
    const [activeSection, setActiveSection] = useState<string>("beranda");

    const { url, props } = usePage<{
        auth?: { user?: AuthUser | null };
        flash?: { success?: string; error?: string };
    }>();

    const currentPath = url.split("?")[0].split("#")[0];
    const isHome = currentPath === "/";
    const isGamePage = currentPath.startsWith("/game/");

    const userRole = props.auth?.user?.role;
    const isAdminSession = userRole === "admin" || userRole === "developer";

    useEffect(() => {
        const unbindStart = router.on("start", (event) => {
            const targetPath = event.detail.visit.url.pathname;
            if (
                event.detail.visit.method === "get" &&
                targetPath !== window.location.pathname
            ) {
                setLoading(true);
            }
            setMobileNavOpen(false);
        });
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

    useEffect(() => {
        const handleScroll = () => {
            const scrollTop = window.scrollY;
            const docHeight =
                document.documentElement.scrollHeight - window.innerHeight;
            setScrollProgress(
                docHeight > 0
                    ? Math.min(100, Math.round((scrollTop / docHeight) * 100))
                    : 0,
            );
            setShowBackTop(scrollTop > 380);

            if (!isHome) return;

            let current = "beranda";
            for (const sec of SECTION_LINKS) {
                const el = document.getElementById(sec.id);
                if (!el) continue;
                const rect = el.getBoundingClientRect();
                if (rect.top <= 160) {
                    current = sec.id;
                }
            }

            if (docHeight > 0 && scrollTop >= docHeight - 60) {
                current = "faq";
            }

            setActiveSection(current);
        };

        handleScroll();
        window.addEventListener("scroll", handleScroll, { passive: true });

        return () => window.removeEventListener("scroll", handleScroll);
    }, [isHome]);

    useEffect(() => {
        if (!isHome || !window.location.hash) return;
        const targetId = window.location.hash.replace("#", "");
        const timer = window.setTimeout(() => {
            document
                .getElementById(targetId)
                ?.scrollIntoView({ behavior: "smooth", block: "start" });
        }, 80);

        return () => window.clearTimeout(timer);
    }, [isHome, url]);

    const handleSectionClick = (
        e: MouseEvent<HTMLAnchorElement>,
        id: string,
    ) => {
        setMobileNavOpen(false);
        if (!isHome) return;

        e.preventDefault();
        const el = document.getElementById(id);
        if (el) {
            el.scrollIntoView({ behavior: "smooth", block: "start" });
            window.history.replaceState(null, "", `#${id}`);
            setActiveSection(id);
        }
    };

    const scrollToTop = () => {
        window.scrollTo({ top: 0, behavior: "smooth" });
    };

    return (
        <div className="harispop-bg flex min-h-screen flex-col overflow-x-clip text-gray-100">
            <Toaster position="top-right" theme="dark" richColors />

            <header className="sticky top-0 z-40 border-b border-purple-500/20 bg-[#070816]/88 backdrop-blur-md">
                {/* Indikator progres gulir */}
                <div className="h-[2px] w-full bg-white/5" aria-hidden="true">
                    <div
                        className="scroll-progress-bar h-full transition-[width] duration-100"
                        style={{ width: `${scrollProgress}%` }}
                    />
                </div>

                <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-2 px-4">
                    <Link
                        href="/"
                        className="group flex shrink-0 items-center gap-2.5 text-lg font-extrabold tracking-wide text-white"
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

                    {/* Navigasi section terarah (Desktop) */}
                    <nav
                        className="hidden items-center gap-1 rounded-full border border-purple-500/20 bg-white/[0.03] p-1 lg:flex"
                        aria-label="Bagian Halaman"
                    >
                        {SECTION_LINKS.map((sec) => {
                            const active = isHome && activeSection === sec.id;
                            return (
                                <a
                                    key={sec.id}
                                    href={`/#${sec.id}`}
                                    onClick={(e) =>
                                        handleSectionClick(e, sec.id)
                                    }
                                    className={`rounded-full border px-3 py-1.5 text-xs font-medium transition ${
                                        active
                                            ? "nav-pill-active"
                                            : "border-transparent text-slate-300 hover:bg-white/5 hover:text-white"
                                    }`}
                                >
                                    {sec.label}
                                </a>
                            );
                        })}
                    </nav>

                    <div className="flex items-center gap-2 text-xs sm:text-sm">
                        <Link
                            href="/cek-transaksi"
                            className="btn-neon-secondary min-h-[40px] px-3 py-2"
                        >
                            <ReceiptText className="h-4 w-4 shrink-0" />
                            <span className="hidden sm:inline">
                                Cek Transaksi
                            </span>
                        </Link>
                        <Link
                            href="/bantuan"
                            className="btn-neon-ghost hidden min-h-[40px] px-3 py-2 md:inline-flex"
                        >
                            <HelpCircle className="h-4 w-4 shrink-0" />
                            <span>Bantuan</span>
                        </Link>
                        <Link
                            href="/admin"
                            title={
                                isAdminSession
                                    ? "Buka Dashboard Admin"
                                    : "Masuk ke halaman Admin"
                            }
                            className="btn-neon-primary min-h-[40px] px-3.5 py-2"
                        >
                            <ShieldCheck className="h-4 w-4 shrink-0" />
                            <span>Admin</span>
                            {isAdminSession && (
                                <span
                                    className="h-2 w-2 rounded-full bg-emerald-300 shadow-[0_0_8px_#6ee7b7]"
                                    aria-label="Sesi admin aktif"
                                />
                            )}
                        </Link>
                        <button
                            type="button"
                            onClick={() => setMobileNavOpen((prev) => !prev)}
                            aria-label={
                                mobileNavOpen
                                    ? "Tutup navigasi"
                                    : "Buka navigasi"
                            }
                            className="btn-neon-ghost h-10 w-10 p-0 lg:hidden"
                        >
                            {mobileNavOpen ? (
                                <X className="h-4 w-4" />
                            ) : (
                                <Menu className="h-4 w-4" />
                            )}
                        </button>
                    </div>
                </div>

                {/* Dropdown navigasi section (Mobile & Tablet) */}
                {mobileNavOpen && (
                    <div className="border-t border-purple-500/20 bg-[#090b1d]/95 px-4 py-3 backdrop-blur-md lg:hidden">
                        <nav
                            className="grid grid-cols-2 gap-2"
                            aria-label="Navigasi Bagian Mobile"
                        >
                            {SECTION_LINKS.map((sec) => {
                                const active =
                                    isHome && activeSection === sec.id;
                                return (
                                    <a
                                        key={sec.id}
                                        href={`/#${sec.id}`}
                                        onClick={(e) =>
                                            handleSectionClick(e, sec.id)
                                        }
                                        className={`flex min-h-[44px] items-center justify-center rounded-xl border text-xs font-medium transition ${
                                            active
                                                ? "nav-pill-active"
                                                : "border-white/10 bg-white/[0.03] text-slate-200 hover:border-purple-400/40"
                                        }`}
                                    >
                                        {sec.label}
                                    </a>
                                );
                            })}
                            <Link
                                href="/bantuan"
                                className="flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-white/10 bg-white/[0.03] text-xs font-medium text-slate-200 hover:border-purple-400/40"
                            >
                                <HelpCircle className="h-3.5 w-3.5" />
                                Bantuan
                            </Link>
                        </nav>
                    </div>
                )}
            </header>

            {/* Bar Tombol Back otomatis untuk halaman pembayaran / sub-halaman */}
            {!isHome && (
                <div className="sticky top-[66px] z-30 border-b border-purple-500/15 bg-[#070816]/90 backdrop-blur-md lg:static lg:border-b-0 lg:bg-transparent">
                    <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-2.5 lg:pt-5 lg:pb-0">
                        <BackButton
                            fallbackHref={isGamePage ? "/#katalog" : "/"}
                            label={
                                isGamePage ? "Kembali ke Katalog" : "Kembali"
                            }
                        />
                        {isGamePage && (
                            <span className="inline-flex items-center gap-1.5 rounded-full border border-cyan-400/30 bg-cyan-500/10 px-3 py-1 text-[11px] font-semibold text-cyan-300">
                                Pembayaran Terpisah
                            </span>
                        )}
                    </div>
                </div>
            )}

            <main
                className={`mx-auto w-full flex-1 ${isHome ? "" : "max-w-6xl px-4 py-6"}`}
            >
                {loading ? (
                    <div
                        className="mx-auto max-w-6xl space-y-4 px-4 py-8"
                        aria-busy="true"
                        aria-label="Memuat halaman"
                    >
                        <div className="h-36 animate-pulse rounded-3xl bg-white/5" />
                        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
                            {Array.from({ length: 8 }).map((_, idx) => (
                                <div
                                    key={idx}
                                    className="h-40 animate-pulse rounded-2xl bg-white/5"
                                />
                            ))}
                        </div>
                    </div>
                ) : (
                    <div className="animate-page-in">{children}</div>
                )}
            </main>

            <footer className="border-t border-purple-500/15 bg-[#060713]/85 py-8 text-center text-xs text-slate-400">
                <div className="mx-auto max-w-6xl space-y-4 px-4">
                    <div className="flex flex-wrap justify-center gap-x-5 gap-y-2">
                        {SECTION_LINKS.map((sec) => (
                            <a
                                key={sec.id}
                                href={`/#${sec.id}`}
                                onClick={(e) => handleSectionClick(e, sec.id)}
                                className="transition hover:text-cyan-300"
                            >
                                {sec.label}
                            </a>
                        ))}
                    </div>
                    <div className="flex flex-wrap justify-center gap-x-5 gap-y-2 text-slate-500">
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
                    <p>
                        © 2026 HarisPoP • Top up cepat tanpa wajib daftar akun
                    </p>
                </div>
            </footer>

            {/* Tombol melayang kembali ke atas */}
            <button
                type="button"
                onClick={scrollToTop}
                aria-label="Kembali ke atas"
                className={`btn-neon-secondary fixed right-4 ${
                    isGamePage ? "bottom-24 sm:bottom-5" : "bottom-5"
                } z-30 h-11 w-11 rounded-full p-0 shadow-[0_8px_24px_rgba(0,0,0,0.6)] transition-all duration-200 ${
                    showBackTop
                        ? "translate-y-0 opacity-100"
                        : "pointer-events-none translate-y-4 opacity-0"
                }`}
            >
                <ArrowUp className="h-4 w-4" />
            </button>
        </div>
    );
}
