"use client";

import { useFavorites } from "@/lib/favorites";
import { cn } from "@/lib/utils";

export function FavoriteButton({ fullName, className }: { fullName: string; className?: string }) {
  const { isFavorite, toggle } = useFavorites();
  const active = isFavorite(fullName);

  return (
    <button
      onClick={() => toggle(fullName)}
      aria-pressed={active}
      aria-label={active ? `Remove ${fullName} from favorites` : `Add ${fullName} to favorites`}
      className={cn(
        "rounded-md p-1.5 text-lg leading-none transition hover:scale-110",
        active ? "text-rose-500" : "text-zinc-400 hover:text-rose-400",
        className,
      )}
    >
      {active ? "♥" : "♡"}
    </button>
  );
}
