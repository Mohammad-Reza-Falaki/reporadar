"use client";

import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { useSearchParams } from "next/navigation";
import { Pagination } from "@/components/pagination";
import { RepoCard } from "@/components/repo-card";
import { MAX_PAGE, PER_PAGE, SORT_VALUES, type SearchResult } from "@/lib/types";
import { formatNumber } from "@/lib/utils";

async function fetchSearch(qs: string): Promise<SearchResult> {
  const res = await fetch(`/api/search${qs ? `?${qs}` : ""}`);
  const body = await res.json().catch(() => null);
  if (!res.ok) throw new Error(body?.error ?? "Failed to load repositories");
  return body as SearchResult;
}

export function ResultsSkeleton() {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3" aria-busy="true">
      {Array.from({ length: 6 }, (_, i) => (
        <div key={i} className="h-44 animate-pulse rounded-xl bg-zinc-200 dark:bg-zinc-800" />
      ))}
    </div>
  );
}

/**
 * The page shell is static (served from the CDN with no server work).
 * Results are fetched here, in the browser, from a cached API route.
 * Crawlers that don't run JavaScript therefore only ever receive the cheap static shell.
 */
export function SearchResults({ initial }: { initial: SearchResult | null }) {
  const sp = useSearchParams();

  // Normalise URL params into a canonical query string (also the cache key)
  const canonical = new URLSearchParams();
  const q = sp.get("q")?.trim();
  const language = sp.get("language");
  const sort = SORT_VALUES.find((s) => s === sp.get("sort"));
  const page = Math.min(MAX_PAGE, Math.max(1, Number(sp.get("page")) || 1));
  if (q) canonical.set("q", q);
  if (language) canonical.set("language", language);
  if (sort) canonical.set("sort", sort);
  if (page > 1) canonical.set("page", String(page));
  const key = canonical.toString();

  const { data, error, isPending, isFetching, refetch } = useQuery({
    queryKey: ["search", key],
    queryFn: () => fetchSearch(key),
    // The default view (no filters) is pre-rendered into the static page
    initialData: key === "" ? (initial ?? undefined) : undefined,
    placeholderData: keepPreviousData,
  });

  if (isPending) return <ResultsSkeleton />;

  if (error && !data) {
    return (
      <div className="py-16 text-center">
        <p className="font-medium">Couldn’t load repositories</p>
        <p className="mx-auto mt-2 max-w-md text-sm text-zinc-500">{error.message}</p>
        <button
          onClick={() => refetch()}
          className="mt-6 rounded-md bg-brand-500 px-4 py-2 text-sm font-medium text-white hover:bg-brand-600"
        >
          Try again
        </button>
      </div>
    );
  }

  const { items, total_count } = data!;
  const totalPages = Math.min(Math.ceil(total_count / PER_PAGE), MAX_PAGE);

  return (
    <div className={isFetching ? "opacity-70 transition-opacity" : "transition-opacity"}>
      <p className="mb-4 text-sm text-zinc-600 dark:text-zinc-400">
        {formatNumber(total_count)} repositories match. Save your favorites and come back to them later.
      </p>

      {items.length === 0 ? (
        <p className="py-16 text-center text-zinc-500">No repositories found. Try a different search.</p>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((repo) => (
            <RepoCard key={repo.id} repo={repo} />
          ))}
        </div>
      )}

      {totalPages > 1 && (
        <Pagination page={page} totalPages={totalPages} searchParams={Object.fromEntries(sp.entries())} />
      )}
    </div>
  );
}
