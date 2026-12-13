"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState, useTransition } from "react";

const LANGUAGES = ["TypeScript", "JavaScript", "Python", "Rust", "Go", "Java", "C++", "Swift"];
const SORTS = [
  { value: "stars", label: "Most stars" },
  { value: "forks", label: "Most forks" },
  { value: "updated", label: "Recently updated" },
];

/** URL is the source of truth, so every search is shareable and SSR-friendly. */
export function SearchControls() {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const [isPending, startTransition] = useTransition();
  const [query, setQuery] = useState(params.get("q") ?? "");

  const update = (changes: Record<string, string | null>) => {
    const next = new URLSearchParams(params.toString());
    for (const [k, v] of Object.entries(changes)) {
      if (v) next.set(k, v);
      else next.delete(k);
    }
    next.delete("page"); // any filter change resets pagination
    startTransition(() => router.push(`${pathname}?${next}`));
  };

  // Debounce typing by 400ms
  useEffect(() => {
    if (query === (params.get("q") ?? "")) return;
    const t = setTimeout(() => update({ q: query || null }), 400);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query]);

  const language = params.get("language");

  return (
    <div className="space-y-4" aria-busy={isPending}>
      <div className="flex flex-col gap-3 sm:flex-row">
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search repositories… (e.g. react, llm, vector database)"
          className="w-full rounded-lg border border-zinc-300 bg-white px-4 py-2.5 text-sm outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/30 dark:border-zinc-700 dark:bg-zinc-900"
        />
        <select
          value={params.get("sort") ?? "stars"}
          onChange={(e) => update({ sort: e.target.value })}
          aria-label="Sort by"
          className="rounded-lg border border-zinc-300 bg-white px-3 py-2.5 text-sm dark:border-zinc-700 dark:bg-zinc-900"
        >
          {SORTS.map((s) => (
            <option key={s.value} value={s.value}>
              {s.label}
            </option>
          ))}
        </select>
      </div>

      <div className="flex flex-wrap gap-2">
        {LANGUAGES.map((l) => (
          <button
            key={l}
            onClick={() => update({ language: language === l ? null : l })}
            aria-pressed={language === l}
            className={`rounded-full border px-3 py-1 text-xs transition ${
              language === l
                ? "border-brand-500 bg-brand-500 text-white"
                : "border-zinc-300 hover:border-brand-500 dark:border-zinc-700"
            }`}
          >
            {l}
          </button>
        ))}
        {isPending && <span className="ml-2 self-center text-xs text-zinc-500">Loading…</span>}
      </div>
    </div>
  );
}
