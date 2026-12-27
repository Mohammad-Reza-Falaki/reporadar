"use client";

import { useQueries } from "@tanstack/react-query";
import Image from "next/image";
import Link from "next/link";
import { FavoriteButton } from "@/components/favorite-button";
import { useFavorites } from "@/lib/favorites";
import type { Repo } from "@/lib/types";
import { avatarUrl, formatNumber } from "@/lib/utils";

async function fetchRepo(fullName: string): Promise<Repo> {
  const res = await fetch(`/api/repos/${fullName}`);
  if (!res.ok) throw new Error((await res.json()).error ?? "Failed to load");
  return res.json();
}

export default function FavoritesPage() {
  const { favorites } = useFavorites();
  const results = useQueries({
    queries: favorites.map((name) => ({ queryKey: ["repo", name], queryFn: () => fetchRepo(name) })),
  });

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold tracking-tight">Favorites</h1>

      {favorites.length === 0 ? (
        <p className="py-16 text-center text-zinc-500">
          Nothing here yet. <Link href="/" className="text-brand-600 hover:underline">Find a repo</Link> and tap the heart.
        </p>
      ) : (
        <ul className="divide-y divide-zinc-200 rounded-xl border border-zinc-200 bg-white dark:divide-zinc-800 dark:border-zinc-800 dark:bg-zinc-900">
          {favorites.map((name, i) => {
            const { data, isPending, error } = results[i] ?? {};
            return (
              <li key={name} className="flex items-center gap-4 p-4">
                {data ? (
                  <Image src={avatarUrl(data.owner.avatar_url, 36)} alt="" width={36} height={36} unoptimized className="rounded-full" />
                ) : (
                  <div className="size-9 animate-pulse rounded-full bg-zinc-200 dark:bg-zinc-800" />
                )}
                <div className="min-w-0 flex-1">
                  <Link href={`/repo/${name}`} className="font-medium hover:underline">
                    {name}
                  </Link>
                  <p className="truncate text-sm text-zinc-500">
                    {isPending ? "Loading…" : error ? error.message : data?.description}
                  </p>
                </div>
                {data && <span className="text-sm text-zinc-500">★ {formatNumber(data.stargazers_count)}</span>}
                <FavoriteButton fullName={name} />
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
