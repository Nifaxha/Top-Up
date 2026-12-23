import { useState, type FormEvent } from "react";
import { router } from "@inertiajs/react";
import StoreLayout from "@/layouts/StoreLayout";
import GameCard, { type GameSummary } from "@/components/GameCard";

interface TestimonialItem {
    id: number;
    display_name: string;
    comment: string;
    order?: {
        game?: {
            name: string;
        };
    } | null;
}

interface HomeProps {
    games: GameSummary[];
    testimonials: TestimonialItem[];
    filters?: {
        q?: string;
    };
}

export default function Home({ games, testimonials, filters }: HomeProps) {
    const [query, setQuery] = useState(filters?.q || "");

    const handleSearch = (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        router.get("/", { q: query }, { preserveState: true, replace: true });
    };

    return (
        <StoreLayout>
            <section className="mb-8 rounded-3xl border border-purple-500/30 bg-gradient-to-r from-purple-900/70 via-[#151232] to-cyan-950/60 p-6">
                <span className="inline-block rounded-full bg-cyan-400/15 px-3 py-1 text-xs font-medium text-cyan-300">
                    Proses otomatis • Tanpa daftar akun
                </span>
                <h1 className="mt-3 text-2xl font-extrabold md:text-4xl">
                    Top Up Game Favoritmu dalam Hitungan Detik
                </h1>
                <p className="mt-2 text-sm text-gray-300">
                    Gunakan kode promo{" "}
                    <strong className="text-cyan-300">GGWP10</strong> untuk
                    diskon sandbox 10%.
                </p>

                <form onSubmit={handleSearch} className="mt-4 flex gap-2">
                    <input
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        placeholder="Cari game (contoh: Mobile Legends, Valorant)..."
                        className="w-full rounded-xl border border-white/15 bg-black/40 px-4 py-3 text-sm focus:border-cyan-400 focus:outline-none"
                    />
                    <button
                        type="submit"
                        className="rounded-xl bg-purple-600 px-5 py-3 text-sm font-semibold hover:bg-purple-500"
                    >
                        Cari
                    </button>
                </form>
            </section>

            <section className="mb-10">
                <h2 className="mb-4 text-lg font-bold">
                    Game &amp; Voucher Populer
                </h2>
                {games.length === 0 ? (
                    <p className="rounded-2xl border border-white/10 bg-[#121222] p-6 text-center text-sm text-gray-400">
                        Game tidak ditemukan untuk pencarian &ldquo;{query}
                        &rdquo;.
                    </p>
                ) : (
                    <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
                        {games.map((game) => (
                            <GameCard key={game.id} game={game} />
                        ))}
                    </div>
                )}
            </section>

            {testimonials.length > 0 && (
                <section className="mb-10">
                    <h2 className="mb-4 text-lg font-bold">
                        Testimoni Pembeli Asli
                    </h2>
                    <div className="grid gap-3 sm:grid-cols-2">
                        {testimonials.map((t) => (
                            <div
                                key={t.id}
                                className="rounded-2xl border border-white/10 bg-[#121222] p-4"
                            >
                                <p className="text-sm text-gray-200">
                                    &ldquo;{t.comment}&rdquo;
                                </p>
                                <p className="mt-2 text-xs text-cyan-300">
                                    {t.display_name} • {t.order?.game?.name}
                                </p>
                            </div>
                        ))}
                    </div>
                </section>
            )}
        </StoreLayout>
    );
}
