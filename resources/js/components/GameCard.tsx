
import { Link } from '@inertiajs/react';

export default function GameCard({ game }) {
  return (
    <Link
      href={`/game/${game.slug}`}
      className="group rounded-2xl border border-purple-500/20 bg-[#121222] p-4 transition hover:border-cyan-400/70"
    >
      <div className="mb-3 flex h-24 items-center justify-center rounded-xl bg-gradient-to-br from-purple-700/40 to-cyan-500/20 text-2xl font-bold text-white">
        {game.name.slice(0, 2).toUpperCase()}
      </div>
      <h3 className="font-semibold text-white group-hover:text-cyan-300">{game.name}</h3>
      <p className="text-xs text-gray-400">{game.publisher}</p>
    </Link>
  );
}