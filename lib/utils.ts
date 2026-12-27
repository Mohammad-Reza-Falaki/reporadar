const compact = new Intl.NumberFormat("en", { notation: "compact", maximumFractionDigits: 1 });

export const formatNumber = (n: number) => compact.format(n);

export function timeAgo(iso: string): string {
  const seconds = Math.round((new Date(iso).getTime() - Date.now()) / 1000);
  const rtf = new Intl.RelativeTimeFormat("en", { numeric: "auto" });
  const units: [Intl.RelativeTimeFormatUnit, number][] = [
    ["year", 31_536_000],
    ["month", 2_592_000],
    ["day", 86_400],
    ["hour", 3_600],
    ["minute", 60],
  ];
  for (const [unit, size] of units) {
    if (Math.abs(seconds) >= size) return rtf.format(Math.round(seconds / size), unit);
  }
  return "just now";
}

/** Deterministic colour per language, no extra API call needed. */
export function languageColor(language: string): string {
  let hash = 0;
  for (const ch of language) hash = (hash * 31 + ch.charCodeAt(0)) % 360;
  return `hsl(${hash} 65% 50%)`;
}

export const cn = (...classes: (string | false | null | undefined)[]) =>
  classes.filter(Boolean).join(" ");

/**
 * GitHub avatars are already small and served from GitHub's CDN, so we skip
 * Vercel image optimisation (it is metered) and just ask GitHub for the size we need.
 * `px` is the displayed size; we request 2x for sharp rendering on retina screens.
 */
export function avatarUrl(url: string, px: number): string {
  const u = new URL(url);
  u.searchParams.set("s", String(px * 2));
  return u.toString();
}
