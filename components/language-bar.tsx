import { languageColor } from "@/lib/utils";

export function LanguageBar({ languages }: { languages: Record<string, number> }) {
  const total = Object.values(languages).reduce((a, b) => a + b, 0);
  if (!total) return null;
  const entries = Object.entries(languages)
    .map(([name, bytes]) => ({ name, pct: (bytes / total) * 100 }))
    .sort((a, b) => b.pct - a.pct);

  return (
    <div>
      <div className="flex h-2.5 overflow-hidden rounded-full" role="img" aria-label="Language breakdown">
        {entries.map((e) => (
          <div key={e.name} style={{ width: `${e.pct}%`, background: languageColor(e.name) }} />
        ))}
      </div>
      <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-zinc-600 dark:text-zinc-400">
        {entries.slice(0, 8).map((e) => (
          <li key={e.name} className="flex items-center gap-1.5">
            <span className="size-2.5 rounded-full" style={{ background: languageColor(e.name) }} />
            {e.name} <span className="text-zinc-400">{e.pct.toFixed(1)}%</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
