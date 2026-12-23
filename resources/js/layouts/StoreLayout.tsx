import { Link } from "@inertiajs/react";
import type { ReactNode } from "react";

interface StoreLayoutProps {
    children: ReactNode;
}

export default function StoreLayout({ children }: StoreLayoutProps) {
    return (
        <div className="flex min-h-screen flex-col bg-[#09090f] text-gray-100">
            <header className="sticky top-0 z-40 border-b border-purple-500/20 bg-[#09090f]/90 backdrop-blur">
                <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3">
                    <Link
                        href="/"
                        className="text-lg font-extrabold tracking-wide text-white"
                    >
                        <span className="text-purple-400">Haris</span>
                        <span className="text-cyan-400">PoP</span>
                    </Link>
                    <nav className="flex items-center gap-3 text-sm">
                        <Link
                            href="/cek-transaksi"
                            className="rounded-lg bg-purple-600/20 px-3 py-2 text-cyan-300 transition hover:bg-purple-600/35"
                        >
                            Cek Transaksi
                        </Link>
                        <Link
                            href="/bantuan"
                            className="text-gray-300 transition hover:text-white"
                        >
                            Bantuan
                        </Link>
                    </nav>
                </div>
            </header>

            <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-6">
                {children}
            </main>

            <footer className="border-t border-white/10 py-6 text-center text-xs text-gray-400">
                <div className="mb-2 flex flex-wrap justify-center gap-4">
                    <Link href="/bantuan" className="hover:text-cyan-300">
                        Bantuan
                    </Link>
                    <Link
                        href="/syarat-ketentuan"
                        className="hover:text-cyan-300"
                    >
                        Syarat &amp; Ketentuan
                    </Link>
                    <Link
                        href="/kebijakan-privasi"
                        className="hover:text-cyan-300"
                    >
                        Privasi
                    </Link>
                    <Link
                        href="/kebijakan-refund"
                        className="hover:text-cyan-300"
                    >
                        Refund
                    </Link>
                </div>
                <p>© 2026 HarisPoP • Top up cepat tanpa wajib daftar akun</p>
            </footer>
        </div>
    );
}
