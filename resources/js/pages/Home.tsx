import { useMemo, useState } from "react";
import { Head, Link } from "@inertiajs/react";
import {
    ArrowRight,
    CheckCircle2,
    ChevronDown,
    Copy,
    CreditCard,
    Gamepad2,
    ReceiptText,
    Search,
    ShieldCheck,
    Sparkles,
    Star,
    Tag,
    Zap,
} from "lucide-react";
import { toast } from "sonner";
import GameCard, { type GameSummary } from "@/components/GameCard";
import ScrollReveal from "@/components/ScrollReveal";
import StoreLayout from "@/layouts/StoreLayout";

interface PromoSummary {
    id: number;
    code: string;
    discount_type: "percent" | "fixed";
    discount_value: number;
    max_discount?: number | null;
    min_purchase: number;
}

interface TestimonialSummary {
    id: number;
    game_name?: string;
    rating: number;
    comment: string;
    created_at_label?: string;
}

interface HomeProps {
    games?: GameSummary[];
    popularGames?: GameSummary[];
    promos?: PromoSummary[];
    testimonials?: TestimonialSummary[];
}

const STEPS = [
    {
        num: "01",
        title: "Pilih Game",
        desc: "Klik kartu game favoritmu di katalog untuk membuka halaman pembayaran terpisah.",
        icon: Gamepad2,
    },
    {
        num: "02",
        title: "Isi ID & Nominal",
        desc: "Masukkan User ID (serta Server ID jika diminta), cek nickname, lalu pilih nominal top up.",
        icon: Search,
    },
    {
        num: "03",
        title: "Pilih Pembayaran",
        desc: "Bayar lewat QRIS, e-wallet, atau Virtual Account bank dengan estimasi biaya transparan.",
        icon: CreditCard,
    },
    {
        num: "04",
        title: "Otomatis Masuk",
        desc: "Setelah pembayaran terkonfirmasi, item diproses otomatis dan status dapat dicek lewat invoice.",
        icon: Zap,
    },
];

const PAYMENT_CHANNELS = [
    "QRIS",
    "GoPay",
    "ShopeePay",
    "BCA Virtual Account",
    "BNI Virtual Account",
    "BRI Virtual Account",
];

const FAQ_ITEMS = [
    {
        q: "Apakah harus daftar akun untuk melakukan top up?",
        a: "Tidak perlu. Kamu bisa langsung memilih game, mengisi User ID, memilih nominal, dan menyelesaikan pembayaran tanpa registrasi.",
    },
    {
        q: "Kenapa halaman pembayaran setiap game dipisah?",
        a: "Agar formulir data akun (seperti User ID / Server ID), daftar nominal, promo, dan estimasi total untuk tiap game tetap fokus dan tidak membingungkan. Tersedia tombol Kembali di atas layar HP supaya mudah balik ke katalog.",
    },
    {
        q: "Bagaimana cara mengecek status transaksi saya?",
        a: "Buka menu Cek Transaksi di header atas lalu masukkan nomor invoice atau data transaksi untuk melihat status pembayaran dan pengiriman terbaru.",
    },
    {
        q: "Bagaimana jika pembayaran berhasil tetapi item belum masuk?",
        a: "Simpan nomor invoice kamu lalu cek statusnya di halaman Cek Transaksi atau hubungi tim melalui halaman Bantuan agar dapat dicek dan diproses ulang.",
    },
];

export default function Home({
    games = [],
    popularGames = [],
    promos = [],
    testimonials = [],
}: HomeProps) {
    const [searchQuery, setSearchQuery] = useState("");
    const [activeCategory, setActiveCategory] = useState("semua");
    const [openFaq, setOpenFaq] = useState<number | null>(0);

    const allGames = useMemo(() => {
        if (games.length > 0) return games;
        return popularGames;
    }, [games, popularGames]);

    const categories = useMemo(() => {
        const set = new Set<string>();
        allGames.forEach((g) => {
            if (g.category) set.add(g.category.toLowerCase());
        });
        return Array.from(set);
    }, [allGames]);

    const hasPopularFlag = useMemo(
        () => allGames.some((g) => Boolean(g.is_popular)),
        [allGames],
    );

    const filteredGames = useMemo(() => {
        const q = searchQuery.trim().toLowerCase();

        return allGames.filter((game) => {
            const matchesSearch =
                q === "" ||
                game.name.toLowerCase().includes(q) ||
                game.publisher.toLowerCase().includes(q);

            const matchesCategory =
                activeCategory === "semua" ||
                (activeCategory === "populer"
                    ? Boolean(game.is_popular)
                    : game.category.toLowerCase() === activeCategory);

            return matchesSearch && matchesCategory;
        });
    }, [allGames, searchQuery, activeCategory]);

    const copyPromoCode = async (code: string) => {
        try {
            await navigator.clipboard.writeText(code);
            toast.success(`Kode promo ${code} berhasil disalin.`);
        } catch {
            toast.error("Gagal menyalin kode. Silakan salin manual.");
        }
    };

    const scrollToSection = (id: string) => {
        document
            .getElementById(id)
            ?.scrollIntoView({ behavior: "smooth", block: "start" });
    };

    return (
        <StoreLayout>
            <Head title="HarisPoP — Top Up Game Cepat & Terpercaya" />

            {/* 1. HERO SECTION */}
            <section
                id="beranda"
                className="section-anchor mx-auto max-w-6xl px-4 pt-10 pb-14 sm:pt-14 sm:pb-20"
            >
                <div className="grid items-center gap-8 lg:grid-cols-12">
                    <div className="space-y-6 lg:col-span-7">
                        <span className="inline-flex items-center gap-2 rounded-full border border-cyan-400/35 bg-cyan-500/10 px-3.5 py-1.5 text-xs font-semibold text-cyan-300">
                            <Sparkles className="h-3.5 w-3.5" />
                            Top Up Instan • Tanpa Wajib Daftar Akun
                        </span>

                        <h1 className="text-3xl leading-tight font-black tracking-tight text-white sm:text-5xl">
                            Top Up Game Favoritmu{" "}
                            <span className="bg-gradient-to-r from-purple-400 via-indigo-300 to-cyan-300 bg-clip-text text-transparent">
                                Lebih Cepat &amp; Terarah
                            </span>
                        </h1>

                        <p className="max-w-xl text-sm leading-relaxed text-slate-300 sm:text-base">
                            Jelajahi katalog game, promo aktif, dan panduan
                            transaksi dalam satu halaman panjang. Saat siap
                            membayar, setiap game punya halaman checkout
                            terpisah yang fokus dan nyaman dipakai di HP.
                        </p>

                        <div className="flex flex-wrap gap-3">
                            <button
                                type="button"
                                onClick={() => scrollToSection("katalog")}
                                className="btn-neon-primary min-h-[46px] px-6 py-2.5 text-sm"
                            >
                                <span>Pilih Game Sekarang</span>
                                <ArrowRight className="h-4 w-4" />
                            </button>
                            <Link
                                href="/cek-transaksi"
                                className="btn-neon-secondary min-h-[46px] px-5 py-2.5 text-sm"
                            >
                                <ReceiptText className="h-4 w-4" />
                                <span>Cek Transaksi</span>
                            </Link>
                        </div>

                        <div className="grid max-w-lg grid-cols-3 gap-3 pt-2">
                            <div className="glass-panel rounded-2xl p-3 text-center">
                                <p className="text-base font-extrabold text-cyan-300 sm:text-lg">
                                    {allGames.length}
                                </p>
                                <p className="text-[11px] text-slate-400">
                                    Katalog Game
                                </p>
                            </div>
                            <div className="glass-panel rounded-2xl p-3 text-center">
                                <p className="text-base font-extrabold text-purple-300 sm:text-lg">
                                    6+
                                </p>
                                <p className="text-[11px] text-slate-400">
                                    Metode Bayar
                                </p>
                            </div>
                            <div className="glass-panel rounded-2xl p-3 text-center">
                                <p className="text-base font-extrabold text-emerald-300 sm:text-lg">
                                    WIB
                                </p>
                                <p className="text-[11px] text-slate-400">
                                    Lacak Invoice
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Panel Pintasan Game Cepat */}
                    <div className="lg:col-span-5">
                        <div className="glass-panel rounded-3xl p-5 sm:p-6">
                            <div className="mb-4 flex items-center justify-between">
                                <h2 className="text-sm font-bold text-white">
                                    Akses Cepat Checkout
                                </h2>
                                <span className="rounded-full bg-purple-500/20 px-2.5 py-0.5 text-[10px] font-bold text-purple-300 uppercase">
                                    Terpisah
                                </span>
                            </div>
                            <div className="space-y-2.5">
                                {allGames.slice(0, 4).map((g) => (
                                    <Link
                                        key={g.id}
                                        href={`/game/${g.slug}`}
                                        className="flex min-h-[54px] items-center justify-between rounded-2xl border border-white/10 bg-black/30 px-4 py-2.5 transition hover:border-cyan-400/60 hover:bg-purple-500/10"
                                    >
                                        <div className="flex items-center gap-3">
                                            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-purple-600/70 to-cyan-500/50 text-xs font-black text-white">
                                                {g.name
                                                    .slice(0, 2)
                                                    .toUpperCase()}
                                            </span>
                                            <div>
                                                <p className="text-sm font-semibold text-white">
                                                    {g.name}
                                                </p>
                                                <p className="text-[11px] text-slate-400">
                                                    {g.publisher}
                                                </p>
                                            </div>
                                        </div>
                                        <ArrowRight className="h-4 w-4 text-cyan-300" />
                                    </Link>
                                ))}
                                {allGames.length === 0 && (
                                    <p className="py-6 text-center text-xs text-slate-400">
                                        Katalog game belum tersedia.
                                    </p>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            <div className="section-divider mx-auto max-w-6xl" />

            {/* 2. KATALOG GAME */}
            <section
                id="katalog"
                className="section-anchor mx-auto max-w-6xl px-4 py-14 sm:py-20"
            >
                <ScrollReveal>
                    <div className="mb-8 flex flex-col justify-between gap-4 md:flex-row md:items-end">
                        <div>
                            <p className="text-xs font-bold tracking-[0.18em] text-cyan-300 uppercase">
                                Bagian 01 • Katalog
                            </p>
                            <h2 className="mt-1 text-2xl font-extrabold text-white sm:text-3xl">
                                Pilih Game &amp; Mulai Top Up
                            </h2>
                            <p className="mt-1 text-xs text-slate-400 sm:text-sm">
                                Setiap game mengarah ke halaman pembayaran
                                tersendiri agar proses checkout tetap rapi.
                            </p>
                        </div>

                        <div className="relative w-full md:w-72">
                            <Search className="pointer-events-none absolute top-3 left-3.5 h-4 w-4 text-slate-400" />
                            <input
                                type="search"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                placeholder="Cari nama game atau publisher..."
                                className="min-h-[42px] w-full rounded-xl border border-purple-500/25 bg-[#0b0e24]/90 py-2 pr-3 pl-10 text-xs text-white placeholder-slate-500 outline-none focus:border-cyan-400/80 sm:text-sm"
                            />
                        </div>
                    </div>

                    {/* Filter kategori */}
                    <div className="mb-6 flex flex-wrap gap-2">
                        <button
                            type="button"
                            onClick={() => setActiveCategory("semua")}
                            className={`min-h-[38px] rounded-full border px-4 text-xs font-semibold transition ${
                                activeCategory === "semua"
                                    ? "nav-pill-active"
                                    : "border-white/15 bg-white/[0.03] text-slate-300 hover:border-purple-400/40"
                            }`}
                        >
                            Semua
                        </button>
                        {hasPopularFlag && (
                            <button
                                type="button"
                                onClick={() => setActiveCategory("populer")}
                                className={`min-h-[38px] rounded-full border px-4 text-xs font-semibold transition ${
                                    activeCategory === "populer"
                                        ? "nav-pill-active"
                                        : "border-white/15 bg-white/[0.03] text-slate-300 hover:border-purple-400/40"
                                }`}
                            >
                                Populer
                            </button>
                        )}
                        {categories.map((cat) => (
                            <button
                                key={cat}
                                type="button"
                                onClick={() => setActiveCategory(cat)}
                                className={`min-h-[38px] rounded-full border px-4 text-xs font-semibold uppercase transition ${
                                    activeCategory === cat
                                        ? "nav-pill-active"
                                        : "border-white/15 bg-white/[0.03] text-slate-300 hover:border-purple-400/40"
                                }`}
                            >
                                {cat}
                            </button>
                        ))}
                    </div>
                </ScrollReveal>

                {filteredGames.length === 0 ? (
                    <div className="glass-panel rounded-2xl p-10 text-center text-sm text-slate-400">
                        Tidak ditemukan game yang cocok dengan pencarian &ldquo;
                        {searchQuery}&rdquo;.
                    </div>
                ) : (
                    <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
                        {filteredGames.map((game, idx) => (
                            <ScrollReveal
                                key={game.id}
                                delay={Math.min(idx * 50, 250)}
                            >
                                <GameCard game={game} />
                            </ScrollReveal>
                        ))}
                    </div>
                )}
            </section>

            <div className="section-divider mx-auto max-w-6xl" />

            {/* 3. PROMO & METODE PEMBAYARAN */}
            <section
                id="promo"
                className="section-anchor mx-auto max-w-6xl px-4 py-14 sm:py-20"
            >
                <ScrollReveal>
                    <div className="mb-8">
                        <p className="text-xs font-bold tracking-[0.18em] text-purple-300 uppercase">
                            Bagian 02 • Promo &amp; Pembayaran
                        </p>
                        <h2 className="mt-1 text-2xl font-extrabold text-white sm:text-3xl">
                            Kode Promo &amp; Kanal Pembayaran Lengkap
                        </h2>
                    </div>
                </ScrollReveal>

                {promos.length > 0 ? (
                    <div className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                        {promos.map((promo, idx) => (
                            <ScrollReveal key={promo.id} delay={idx * 70}>
                                <div className="glass-panel flex h-full flex-col justify-between gap-4 rounded-2xl p-5">
                                    <div>
                                        <span className="inline-flex items-center gap-1.5 rounded-full border border-cyan-400/35 bg-cyan-500/10 px-2.5 py-0.5 text-[11px] font-bold text-cyan-300">
                                            <Tag className="h-3 w-3" />
                                            {promo.discount_type === "percent"
                                                ? `Diskon ${promo.discount_value}%`
                                                : `Potongan Rp ${promo.discount_value.toLocaleString("id-ID")}`}
                                        </span>
                                        <p className="mt-3 font-mono text-lg font-extrabold tracking-wider text-white">
                                            {promo.code}
                                        </p>
                                        <p className="mt-1 text-xs text-slate-400">
                                            Min. belanja Rp{" "}
                                            {promo.min_purchase.toLocaleString(
                                                "id-ID",
                                            )}
                                            {promo.max_discount
                                                ? ` • Maks. diskon Rp ${promo.max_discount.toLocaleString("id-ID")}`
                                                : ""}
                                        </p>
                                    </div>
                                    <button
                                        type="button"
                                        onClick={() =>
                                            copyPromoCode(promo.code)
                                        }
                                        className="btn-neon-secondary min-h-[40px] w-full text-xs"
                                    >
                                        <Copy className="h-3.5 w-3.5" />
                                        Salin Kode Promo
                                    </button>
                                </div>
                            </ScrollReveal>
                        ))}
                    </div>
                ) : (
                    <ScrollReveal>
                        <div className="glass-panel mb-8 flex flex-col items-start justify-between gap-4 rounded-3xl p-6 sm:flex-row sm:items-center">
                            <div className="flex items-start gap-3">
                                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-purple-400/35 bg-purple-500/15 text-purple-300">
                                    <Tag className="h-5 w-5" />
                                </span>
                                <div>
                                    <h3 className="text-base font-bold text-white">
                                        Punya Kode Promo?
                                    </h3>
                                    <p className="mt-1 text-xs text-slate-400 sm:text-sm">
                                        Masukkan kode promo langsung di bagian
                                        metode pembayaran saat checkout di
                                        halaman game pilihanmu.
                                    </p>
                                </div>
                            </div>
                            <button
                                type="button"
                                onClick={() => scrollToSection("katalog")}
                                className="btn-neon-primary min-h-[42px] shrink-0 px-5 text-xs"
                            >
                                Pakai di Checkout
                            </button>
                        </div>
                    </ScrollReveal>
                )}

                <ScrollReveal delay={100}>
                    <div className="glass-panel rounded-2xl p-5">
                        <p className="mb-3 text-xs font-semibold text-slate-300">
                            Metode Pembayaran Tersedia:
                        </p>
                        <div className="flex flex-wrap gap-2">
                            {PAYMENT_CHANNELS.map((channel) => (
                                <span
                                    key={channel}
                                    className="rounded-xl border border-purple-500/25 bg-[#0a0d22] px-3.5 py-2 text-xs font-semibold text-slate-200"
                                >
                                    {channel}
                                </span>
                            ))}
                        </div>
                    </div>
                </ScrollReveal>
            </section>

            <div className="section-divider mx-auto max-w-6xl" />

            {/* 4. CARA TOP UP */}
            <section
                id="cara-topup"
                className="section-anchor mx-auto max-w-6xl px-4 py-14 sm:py-20"
            >
                <ScrollReveal>
                    <div className="mb-8 text-center">
                        <p className="text-xs font-bold tracking-[0.18em] text-cyan-300 uppercase">
                            Bagian 03 • Panduan
                        </p>
                        <h2 className="mt-1 text-2xl font-extrabold text-white sm:text-3xl">
                            4 Langkah Mudah Top Up di HarisPoP
                        </h2>
                    </div>
                </ScrollReveal>

                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    {STEPS.map((step, idx) => {
                        const Icon = step.icon;
                        return (
                            <ScrollReveal key={step.num} delay={idx * 80}>
                                <div className="kpi-card relative flex h-full flex-col rounded-2xl p-5">
                                    <div className="mb-4 flex items-center justify-between">
                                        <span className="flex h-11 w-11 items-center justify-center rounded-xl border border-cyan-400/30 bg-cyan-500/12 text-cyan-300">
                                            <Icon className="h-5 w-5" />
                                        </span>
                                        <span className="font-mono text-2xl font-black text-purple-400/45">
                                            {step.num}
                                        </span>
                                    </div>
                                    <h3 className="text-base font-bold text-white">
                                        {step.title}
                                    </h3>
                                    <p className="mt-1.5 text-xs leading-relaxed text-slate-400">
                                        {step.desc}
                                    </p>
                                </div>
                            </ScrollReveal>
                        );
                    })}
                </div>
            </section>

            <div className="section-divider mx-auto max-w-6xl" />

            {/* 5. ULASAN / JAMINAN LAYANAN */}
            <section
                id="ulasan"
                className="section-anchor mx-auto max-w-6xl px-4 py-14 sm:py-20"
            >
                <ScrollReveal>
                    <div className="mb-8 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
                        <div>
                            <p className="text-xs font-bold tracking-[0.18em] text-purple-300 uppercase">
                                Bagian 04 • Kepercayaan
                            </p>
                            <h2 className="mt-1 text-2xl font-extrabold text-white sm:text-3xl">
                                {testimonials.length > 0
                                    ? "Apa Kata Pembeli"
                                    : "Jaminan Transaksi Nyaman"}
                            </h2>
                        </div>
                        <Link
                            href="/cek-transaksi"
                            className="text-xs font-semibold text-cyan-300 hover:underline"
                        >
                            Lacak invoice saya →
                        </Link>
                    </div>
                </ScrollReveal>

                {testimonials.length > 0 ? (
                    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                        {testimonials.map((item, idx) => (
                            <ScrollReveal key={item.id} delay={idx * 70}>
                                <div className="glass-panel flex h-full flex-col justify-between gap-3 rounded-2xl p-5">
                                    <div className="space-y-2">
                                        <div className="flex items-center gap-0.5 text-amber-300">
                                            {Array.from({
                                                length: Math.min(
                                                    5,
                                                    Math.max(1, item.rating),
                                                ),
                                            }).map((_, i) => (
                                                <Star
                                                    key={i}
                                                    className="h-3.5 w-3.5 fill-amber-300"
                                                />
                                            ))}
                                        </div>
                                        <p className="text-xs leading-relaxed text-slate-200">
                                            &ldquo;{item.comment}&rdquo;
                                        </p>
                                    </div>
                                    <p className="text-[11px] text-slate-400">
                                        {item.game_name ?? "Pembeli HarisPoP"}
                                        {item.created_at_label
                                            ? ` • ${item.created_at_label}`
                                            : ""}
                                    </p>
                                </div>
                            </ScrollReveal>
                        ))}
                    </div>
                ) : (
                    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                        {[
                            {
                                title: "Privasi Nomor WhatsApp",
                                desc: "Nomor kontak disamarkan di tabel administrasi dan hanya dibuka saat dibutuhkan untuk penanganan pesanan.",
                                icon: ShieldCheck,
                            },
                            {
                                title: "Biaya Transparan Sejak Awal",
                                desc: "Biaya admin tiap metode pembayaran dan estimasi total tampil jelas sebelum tombol Beli Sekarang ditekan.",
                                icon: CheckCircle2,
                            },
                            {
                                title: "Navigasi Aman di Layar HP",
                                desc: "Setiap halaman checkout dilengkapi tombol Kembali berukuran ramah sentuhan agar mudah kembali ke katalog.",
                                icon: Gamepad2,
                            },
                        ].map((card, idx) => {
                            const Icon = card.icon;
                            return (
                                <ScrollReveal key={card.title} delay={idx * 80}>
                                    <div className="glass-panel h-full rounded-2xl p-5">
                                        <Icon className="mb-3 h-6 w-6 text-cyan-300" />
                                        <h3 className="text-sm font-bold text-white">
                                            {card.title}
                                        </h3>
                                        <p className="mt-1.5 text-xs leading-relaxed text-slate-400">
                                            {card.desc}
                                        </p>
                                    </div>
                                </ScrollReveal>
                            );
                        })}
                    </div>
                )}
            </section>

            <div className="section-divider mx-auto max-w-6xl" />

            {/* 6. FAQ & CTA PENUTUP */}
            <section
                id="faq"
                className="section-anchor mx-auto max-w-4xl px-4 py-14 sm:py-20"
            >
                <ScrollReveal>
                    <div className="mb-8 text-center">
                        <p className="text-xs font-bold tracking-[0.18em] text-cyan-300 uppercase">
                            Bagian 05 • FAQ
                        </p>
                        <h2 className="mt-1 text-2xl font-extrabold text-white sm:text-3xl">
                            Pertanyaan yang Sering Ditanyakan
                        </h2>
                    </div>

                    <div className="space-y-3">
                        {FAQ_ITEMS.map((item, idx) => {
                            const isOpen = openFaq === idx;
                            return (
                                <div
                                    key={item.q}
                                    className="glass-panel overflow-hidden rounded-2xl transition"
                                >
                                    <button
                                        type="button"
                                        onClick={() =>
                                            setOpenFaq(isOpen ? null : idx)
                                        }
                                        aria-expanded={isOpen}
                                        className="flex min-h-[54px] w-full items-center justify-between gap-3 px-5 py-3.5 text-left text-sm font-semibold text-white"
                                    >
                                        <span>{item.q}</span>
                                        <ChevronDown
                                            className={`h-4 w-4 shrink-0 text-cyan-300 transition-transform duration-200 ${
                                                isOpen ? "rotate-180" : ""
                                            }`}
                                        />
                                    </button>
                                    {isOpen && (
                                        <div className="border-t border-white/8 px-5 py-3.5 text-xs leading-relaxed text-slate-300">
                                            {item.a}
                                        </div>
                                    )}
                                </div>
                            );
                        })}
                    </div>

                    <div className="glass-panel mt-10 rounded-3xl p-6 text-center sm:p-8">
                        <h3 className="text-xl font-extrabold text-white sm:text-2xl">
                            Siap Top Up Sekarang?
                        </h3>
                        <p className="mx-auto mt-2 max-w-md text-xs text-slate-400 sm:text-sm">
                            Pilih game dari katalog dan selesaikan pembayaran di
                            halaman checkout terpisah.
                        </p>
                        <div className="mt-5 flex flex-wrap justify-center gap-3">
                            <button
                                type="button"
                                onClick={() => scrollToSection("katalog")}
                                className="btn-neon-primary min-h-[44px] px-6 text-sm"
                            >
                                Buka Katalog Game
                            </button>
                            <Link
                                href="/bantuan"
                                className="btn-neon-ghost min-h-[44px] px-5 text-sm"
                            >
                                Pusat Bantuan
                            </Link>
                        </div>
                    </div>
                </ScrollReveal>
            </section>
        </StoreLayout>
    );
}
