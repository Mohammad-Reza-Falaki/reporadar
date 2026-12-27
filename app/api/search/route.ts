import { NextResponse, type NextRequest } from "next/server";
import { GitHubError, searchRepos } from "@/lib/github";
import { MAX_PAGE, SORT_VALUES } from "@/lib/types";

// Public + cacheable: Vercel's CDN keeps each distinct query for 5 minutes,
// so repeated searches (and crawlers) don't re-run this function.
const CACHE = "public, s-maxage=300, stale-while-revalidate=900";

export async function GET(req: NextRequest) {
  const sp = req.nextUrl.searchParams;

  // Treat every input as untrusted: clamp lengths and allow-list values
  const q = sp.get("q")?.trim().slice(0, 100) || undefined;
  const rawLanguage = sp.get("language") ?? "";
  const language = /^[\w+#. -]{1,30}$/.test(rawLanguage) ? rawLanguage : undefined;
  const sort = SORT_VALUES.find((s) => s === sp.get("sort"));
  const page = Math.min(MAX_PAGE, Math.max(1, Number(sp.get("page")) || 1));

  try {
    const data = await searchRepos({ q, language, sort, page });
    return NextResponse.json(data, { headers: { "Cache-Control": CACHE } });
  } catch (e) {
    const status = e instanceof GitHubError ? e.status : 500;
    return NextResponse.json(
      { error: (e as Error).message },
      { status, headers: { "Cache-Control": "no-store" } },
    );
  }
}
