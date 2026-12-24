import { Link } from "@inertiajs/react";

export interface GameSummary {
    id: number;
    slug: string;
    name: string;
    publisher: string;
    category: string;
}

export default function GameCard({ game }: { game: GameSummary }) {
    return (
        <Link
            href={`/game/${game.slug}`}
            className="game-card-glow group block rounded-2xl border border-purple-500/20 bg-[#121222] p-4 hover:border-cyan-400/70 focus-visible:outline-2 focus-visible:outline-cyan-400"
        >
            <div className="mb-3 flex h-24 items-center justify-center rounded-xl bg-gradient-to-br from-purple-700/45 to-cyan-500/25 text-2xl font-bold text-white transition-colors group-hover:from-purple-600/55 group-hover:to-cyan-400/35">
                {game.name.slice(0, 2).toUpperCase()}
            </div>
            <h3 className="font-semibold text-white group-hover:text-cyan-300">
                {game.name}
            </h3>
            <p className="text-xs text-gray-400">{game.publisher}</p>
        </Link>
    );
}
