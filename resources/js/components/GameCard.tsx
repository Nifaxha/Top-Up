import { Link } from "@inertiajs/react";
import { ArrowRight, Flame } from "lucide-react";

export interface GameSummary {
    id: number;
    slug: string;
    name: string;
    publisher: string;
    category: string;
    is_popular?: boolean;
}

export default function GameCard({ game }: { game: GameSummary }) {
    return (
        <Link
            href={`/game/${game.slug}`}
            className="game-card-glow group relative flex h-full flex-col rounded-2xl border border-purple-500/20 bg-gradient-to-b from-[#151733] to-[#0f1024] p-4 hover:border-cyan-400/70 focus-visible:outline-2 focus-visible:outline-cyan-400"
        >
            {game.is_popular && (
                <span className="absolute top-3 right-3 inline-flex items-center gap-1 rounded-full border border-amber-400/40 bg-amber-500/15 px-2 py-0.5 text-[10px] font-bold text-amber-300">
                    <Flame className="h-3 w-3" />
                    Populer
                </span>
            )}

            <div className="mb-3 flex h-24 items-center justify-center rounded-xl bg-gradient-to-br from-purple-700/45 via-indigo-600/35 to-cyan-500/25 text-2xl font-black tracking-wide text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.12)] transition-colors group-hover:from-purple-600/60 group-hover:to-cyan-400/35">
                {game.name.slice(0, 2).toUpperCase()}
            </div>

            <div className="flex flex-1 flex-col justify-between gap-2">
                <div>
                    <h3 className="font-bold text-white transition-colors group-hover:text-cyan-300">
                        {game.name}
                    </h3>
                    <p className="text-xs text-slate-400">{game.publisher}</p>
                </div>

                <div className="flex items-center justify-between border-t border-white/8 pt-2.5 text-[11px] font-medium">
                    <span className="text-slate-400 uppercase">
                        {game.category}
                    </span>
                    <span className="inline-flex items-center gap-1 text-cyan-300 transition-transform group-hover:translate-x-0.5">
                        Top Up
                        <ArrowRight className="h-3 w-3" />
                    </span>
                </div>
            </div>
        </Link>
    );
}
