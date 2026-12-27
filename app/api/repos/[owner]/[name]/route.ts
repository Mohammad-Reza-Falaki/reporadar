import { NextResponse } from "next/server";
import { GitHubError, getRepo } from "@/lib/github";

/** Thin proxy so client components never see the token and share the server cache. */
export async function GET(_req: Request, ctx: RouteContext<"/api/repos/[owner]/[name]">) {
  const { owner, name } = await ctx.params;
  try {
    return NextResponse.json(await getRepo(owner, name), {
      headers: { "Cache-Control": "public, s-maxage=600, stale-while-revalidate=3600" },
    });
  } catch (e) {
    const status = e instanceof GitHubError ? e.status : 500;
    return NextResponse.json({ error: (e as Error).message }, { status, headers: { "Cache-Control": "no-store" } });
  }
}
