import Link from "next/link";

type Props = { page: number; totalPages: number; searchParams: Record<string, string | undefined> };

export function Pagination({ page, totalPages, searchParams }: Props) {
  const href = (p: number) => {
    const qs = new URLSearchParams(
      Object.entries({ ...searchParams, page: String(p) }).filter(([, v]) => v) as [string, string][],
    );
    return `/?${qs}`;
  };
  const base = "rounded-md border border-zinc-300 px-4 py-2 text-sm dark:border-zinc-700";

  return (
    <nav className="mt-8 flex items-center justify-center gap-3" aria-label="Pagination">
      {page > 1 ? (
        <Link href={href(page - 1)} rel="nofollow" className={`${base} hover:bg-zinc-100 dark:hover:bg-zinc-800`}>
          ← Previous
        </Link>
      ) : (
        <span className={`${base} opacity-40`}>← Previous</span>
      )}
      <span className="text-sm text-zinc-500">
        Page {page} of {totalPages}
      </span>
      {page < totalPages ? (
        <Link href={href(page + 1)} rel="nofollow" className={`${base} hover:bg-zinc-100 dark:hover:bg-zinc-800`}>
          Next →
        </Link>
      ) : (
        <span className={`${base} opacity-40`}>Next →</span>
      )}
    </nav>
  );
}
