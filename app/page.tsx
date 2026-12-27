import { Suspense } from "react";
import { SearchControls } from "@/components/search-controls";
import { ResultsSkeleton, SearchResults } from "@/components/search-results";
import { searchRepos } from "@/lib/github";

// Static page, rebuilt in the background at most once an hour.
// It reads no request data, so visitors and crawlers get cached HTML from the CDN.
export const revalidate = 3600;

export default async function Home() {
  // Pre-render the default view; if GitHub is unavailable, the client fetches instead
  const initial = await searchRepos({}).catch(() => null);

  return (
    <div className="space-y-8">
      <section>
        <h1 className="text-3xl font-bold tracking-tight">Discover great open source</h1>
        <p className="mt-2 text-zinc-600 dark:text-zinc-400">
          Search GitHub repositories, open a detail page, and save your favorites.
        </p>
      </section>

      <Suspense fallback={<div className="h-[7.5rem]" />}>
        <SearchControls />
      </Suspense>

      <Suspense fallback={<ResultsSkeleton />}>
        <SearchResults initial={initial} />
      </Suspense>
    </div>
  );
}
