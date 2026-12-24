import { useEffect, useState, type ComponentType, type ReactNode } from "react";
import { Head, Link, router, usePage } from "@inertiajs/react";
import {
    Activity,
    ChevronLeft,
    ChevronRight,
    ExternalLink,
    Gamepad2,
    LayoutDashboard,
    LogOut,
    Menu,
    Receipt,
    ShieldCheck,
    Sparkles,
    Tag,
    Users,
    X,
} from "lucide-react";
import { Toaster, toast } from "sonner";

interface AuthUser {
    id: number;
    name: string;
    email: string;
    role: "user" | "admin" | "developer";
    two_factor_enabled: boolean;
}

interface NavItem {
    label: string;
    href: string;
    icon: ComponentType<{ className?: string }>;
    devOnly?: boolean;
}

const MENU_ITEMS: NavItem[] = [
    { label: "Dashboard", href: "/admin", icon: LayoutDashboard },
    { label: "Transaksi", href: "/admin/transactions", icon: Receipt },
    { label: "Produk", href: "/admin/products", icon: Gamepad2 },
    { label: "Promo", href: "/admin/promos", icon: Tag },
    { label: "Akun", href: "/admin/accounts", icon: Users, devOnly: true },
    {
        label: "Log Aktivitas",
        href: "/admin/logs",
        icon: Activity,
        devOnly: true,
    },
];

export default function AdminLayout({
    title,
    children,
}: {
    title: string;
    children: ReactNode;
}) {
    const { url, props } = usePage<{
        auth?: { user?: AuthUser | null };
        flash?: { success?: string; error?: string };
    }>();

    const user = props.auth?.user;
    const isDeveloper = user?.role === "developer";

    const [collapsed, setCollapsed] = useState(false);
    const [mobileOpen, setMobileOpen] = useState(false);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        const saved = localStorage.getItem("harispop_sidebar_collapsed");
        if (saved === "1") setCollapsed(true);
    }, []);

    useEffect(() => {
        const unbindStart = router.on("start", () => setLoading(true));
        const unbindFinish = router.on("finish", () => {
            setLoading(false);
            setMobileOpen(false);
        });

        return () => {
            unbindStart();
            unbindFinish();
        };
    }, []);

    useEffect(() => {
        if (props.flash?.success) toast.success(props.flash.success);
        if (props.flash?.error) toast.error(props.flash.error);
    }, [props.flash?.success, props.flash?.error]);

    const toggleCollapse = () => {
        const next = !collapsed;
        setCollapsed(next);
        localStorage.setItem("harispop_sidebar_collapsed", next ? "1" : "0");
    };

    const currentPath = url.split("?")[0];
    const isActive = (href: string) =>
        href === "/admin"
            ? currentPath === "/admin"
            : currentPath.startsWith(href);

    const visibleItems = MENU_ITEMS.filter(
        (item) => !item.devOnly || isDeveloper,
    );

    const renderNav = (isMobile = false) => (
        <nav className="flex-1 space-y-1.5 px-3 py-4" aria-label="Menu Admin">
            {visibleItems.map((item) => {
                const Icon = item.icon;
                const active = isActive(item.href);

                return (
                    <Link
                        key={item.href}
                        href={item.href}
                        aria-current={active ? "page" : undefined}
                        title={collapsed && !isMobile ? item.label : undefined}
                        className={`group flex items-center gap-3 rounded-xl border px-3 py-2.5 text-sm font-medium transition-all duration-200 ${
                            active
                                ? "neon-active-item text-white"
                                : "border-transparent text-slate-300 hover:border-purple-500/30 hover:bg-purple-500/12 hover:text-cyan-200"
                        }`}
                    >
                        <Icon
                            className={`h-5 w-5 shrink-0 transition-colors ${
                                active
                                    ? "text-cyan-300 drop-shadow-[0_0_8px_rgba(34,211,238,0.85)]"
                                    : "text-slate-400 group-hover:text-cyan-300"
                            }`}
                        />
                        {(!collapsed || isMobile) && (
                            <span className="truncate">{item.label}</span>
                        )}
                    </Link>
                );
            })}
        </nav>
    );

    const headTitle =
        title === "Dashboard"
            ? "Admin — Dashboard | HarisPoP"
            : `${title} — Admin | HarisPoP`;

    return (
        <div className="harispop-admin-bg flex min-h-screen text-gray-100">
            <Head title={headTitle} />
            <Toaster position="top-right" theme="dark" richColors />

            {/* Desktop Sidebar */}
            <aside
                className={`sticky top-0 hidden h-screen shrink-0 flex-col border-r border-purple-500/25 bg-gradient-to-b from-[#0f0d28]/95 via-[#0a0c21]/95 to-[#060816]/95 backdrop-blur-md transition-[width] duration-300 lg:flex ${
                    collapsed ? "w-20" : "w-64"
                }`}
            >
                <div className="flex h-16 items-center justify-between border-b border-purple-500/20 px-4">
                    <Link
                        href="/admin"
                        className="flex items-center gap-2.5 overflow-hidden"
                    >
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-purple-600 via-indigo-500 to-cyan-400 shadow-[0_0_20px_rgba(99,102,241,0.55)]">
                            <Sparkles className="h-4 w-4 text-white" />
                        </div>
                        {!collapsed && (
                            <div className="min-w-0 leading-tight">
                                <span className="block truncate text-base font-extrabold tracking-wide">
                                    <span className="text-purple-300">
                                        Haris
                                    </span>
                                    <span className="text-cyan-300">PoP</span>
                                </span>
                                <span className="block text-[10px] font-bold tracking-[0.16em] text-indigo-300/80 uppercase">
                                    Admin Panel
                                </span>
                            </div>
                        )}
                    </Link>
                    <button
                        type="button"
                        onClick={toggleCollapse}
                        aria-label={
                            collapsed ? "Perluas sidebar" : "Ciutkan sidebar"
                        }
                        className="btn-neon-ghost h-8 w-8 shrink-0 p-0"
                    >
                        {collapsed ? (
                            <ChevronRight className="h-4 w-4" />
                        ) : (
                            <ChevronLeft className="h-4 w-4" />
                        )}
                    </button>
                </div>

                {renderNav(false)}

                <div className="space-y-2 border-t border-purple-500/20 p-3">
                    <Link
                        href="/settings/security"
                        title={collapsed ? "Keamanan & 2FA" : undefined}
                        className="btn-neon-ghost w-full justify-start px-3 py-2 text-xs"
                    >
                        <ShieldCheck className="h-4 w-4 shrink-0 text-cyan-300" />
                        {!collapsed && <span>Keamanan &amp; 2FA</span>}
                    </Link>
                    <Link
                        href="/logout"
                        method="post"
                        as="button"
                        title={collapsed ? "Keluar" : undefined}
                        className="flex w-full items-center gap-3 rounded-xl border border-rose-500/25 bg-rose-500/10 px-3 py-2 text-left text-xs font-medium text-rose-300 transition hover:border-rose-400/50 hover:bg-rose-500/20 hover:text-rose-200"
                    >
                        <LogOut className="h-4 w-4 shrink-0" />
                        {!collapsed && <span>Keluar</span>}
                    </Link>
                </div>
            </aside>

            {/* Mobile Drawer */}
            {mobileOpen && (
                <div className="fixed inset-0 z-50 flex lg:hidden">
                    <div
                        className="fixed inset-0 bg-black/75 backdrop-blur-xs"
                        onClick={() => setMobileOpen(false)}
                    />
                    <aside className="relative z-10 flex h-full w-64 flex-col border-r border-purple-500/30 bg-[#0d0c24] shadow-[0_0_45px_rgba(124,58,237,0.35)]">
                        <div className="flex h-16 items-center justify-between border-b border-purple-500/20 px-4">
                            <div className="flex items-center gap-2.5">
                                <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-purple-600 to-cyan-400">
                                    <Sparkles className="h-4 w-4 text-white" />
                                </div>
                                <div className="leading-tight">
                                    <span className="block text-base font-extrabold">
                                        <span className="text-purple-300">
                                            Haris
                                        </span>
                                        <span className="text-cyan-300">
                                            PoP
                                        </span>
                                    </span>
                                    <span className="block text-[9px] font-bold tracking-[0.16em] text-indigo-300/80 uppercase">
                                        Admin Panel
                                    </span>
                                </div>
                            </div>
                            <button
                                type="button"
                                onClick={() => setMobileOpen(false)}
                                aria-label="Tutup menu"
                                className="btn-neon-ghost h-8 w-8 p-0"
                            >
                                <X className="h-4 w-4" />
                            </button>
                        </div>
                        {renderNav(true)}
                        <div className="space-y-2 border-t border-purple-500/20 p-3">
                            <Link
                                href="/settings/security"
                                className="btn-neon-ghost w-full justify-start px-3 py-2 text-xs"
                            >
                                <ShieldCheck className="h-4 w-4 text-cyan-300" />
                                Keamanan &amp; 2FA
                            </Link>
                            <Link
                                href="/logout"
                                method="post"
                                as="button"
                                className="flex w-full items-center gap-3 rounded-xl border border-rose-500/25 bg-rose-500/10 px-3 py-2 text-left text-xs font-medium text-rose-300 hover:bg-rose-500/20"
                            >
                                <LogOut className="h-4 w-4" />
                                Keluar
                            </Link>
                        </div>
                    </aside>
                </div>
            )}

            {/* Main Content */}
            <div className="flex min-w-0 flex-1 flex-col">
                <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-purple-500/20 bg-[#060713]/85 px-4 backdrop-blur-md lg:px-6">
                    <div className="flex items-center gap-3">
                        <button
                            type="button"
                            onClick={() => setMobileOpen(true)}
                            aria-label="Buka menu"
                            className="btn-neon-ghost h-9 w-9 p-0 lg:hidden"
                        >
                            <Menu className="h-5 w-5" />
                        </button>
                        <div>
                            <h1 className="truncate text-base font-bold text-white sm:text-lg">
                                {title}
                            </h1>
                        </div>
                    </div>
                    <div className="flex items-center gap-2.5 text-xs">
                        <Link
                            href="/"
                            className="btn-neon-secondary hidden px-3 py-1.5 sm:inline-flex"
                        >
                            <ExternalLink className="h-3.5 w-3.5" />
                            <span>Lihat Toko</span>
                        </Link>
                        {user && (
                            <div className="flex items-center gap-2 rounded-full border border-purple-500/35 bg-purple-500/12 px-3 py-1.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]">
                                <span className="max-w-[120px] truncate font-medium text-gray-100">
                                    {user.name}
                                </span>
                                <span className="rounded-md bg-gradient-to-r from-indigo-500/35 to-cyan-500/30 px-1.5 py-0.5 text-[10px] font-bold tracking-wide text-cyan-200 uppercase">
                                    {user.role}
                                </span>
                            </div>
                        )}
                    </div>
                </header>

                <main className="flex-1 p-4 lg:p-6">
                    {loading ? (
                        <div
                            className="space-y-4"
                            aria-busy="true"
                            aria-label="Memuat data admin"
                        >
                            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                                {Array.from({ length: 4 }).map((_, i) => (
                                    <div
                                        key={i}
                                        className="h-28 animate-pulse rounded-2xl bg-white/5"
                                    />
                                ))}
                            </div>
                            <div className="h-72 animate-pulse rounded-2xl bg-white/5" />
                        </div>
                    ) : (
                        <div className="animate-page-in">{children}</div>
                    )}
                </main>
            </div>
        </div>
    );
}
