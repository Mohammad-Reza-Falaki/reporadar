import { Suspense } from "react";
import { Pagination } from "@/components/pagination";
import { RepoCard } from "@/components/repo-card";
import { SearchControls } from "@/components/search-controls";
import { PER_PAGE, searchRepos, type SearchParams } from "@/lib/github";
import { formatNumber } from "@/lib/utils";

type PageProps = { searchParams: Promise<Record<string, string | undefined>> };

export default async function Home({ searchParams }: PageProps) {
  const sp = await searchParams;
  const page = Math.max(1, Number(sp.page) || 1);
  const sort = (["stars", "forks", "updated"] as const).find((s) => s === sp.sort);

  const params: SearchParams = { q: sp.q, language: sp.language, sort, page };
  const { items, total_count } = await searchRepos(params);
  // GitHub only serves the first 1,000 search results
  const totalPages = Math.min(Math.ceil(total_count / PER_PAGE), Math.floor(1000 / PER_PAGE));

  return (
    <div className="space-y-8">
      <section>
        <h1 className="text-3xl font-bold tracking-tight">Discover great open source</h1>
        <p className="mt-2 text-zinc-600 dark:text-zinc-400">
          {formatNumber(total_count)} repositories match. Save your favorites and come back to them later.
        </p>
      </section>

      <Suspense>
        <SearchControls />
      </Suspense>

      {items.length === 0 ? (
        <p className="py-16 text-center text-zinc-500">No repositories found. Try a different search.</p>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((repo) => (
            <RepoCard key={repo.id} repo={repo} />
          ))}
        </div>
      )}

      {totalPages > 1 && <Pagination page={page} totalPages={totalPages} searchParams={sp} />}
    </div>
  );
}
