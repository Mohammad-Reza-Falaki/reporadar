export default function Loading() {
  return (
    <div className="space-y-8">
      <div className="h-9 w-72 animate-pulse rounded bg-zinc-200 dark:bg-zinc-800" />
      <div className="h-11 animate-pulse rounded-lg bg-zinc-200 dark:bg-zinc-800" />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }, (_, i) => (
          <div key={i} className="h-44 animate-pulse rounded-xl bg-zinc-200 dark:bg-zinc-800" />
        ))}
      </div>
    </div>
  );
}
