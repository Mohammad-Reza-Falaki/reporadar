import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { FavoriteButton } from "@/components/favorite-button";
import { LanguageBar } from "@/components/language-bar";
import { GitHubError, getContributors, getLanguages, getRepo } from "@/lib/github";
import { avatarUrl, formatNumber, timeAgo } from "@/lib/utils";

type Props = { params: Promise<{ owner: string; name: string }> };

// Render each repo page on first visit, then serve it from the CDN cache for an hour.
// Returning no params keeps the build fast and independent of the GitHub API.
export const revalidate = 3600;
export function generateStaticParams() {
  return [];
}

async function loadRepo(owner: string, name: string) {
  try {
    return await getRepo(owner, name);
  } catch (e) {
    if (e instanceof GitHubError && e.status === 404) notFound();
    throw e;
  }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { owner, name } = await params;
  const repo = await loadRepo(owner, name);
  return { title: repo.full_name, description: repo.description ?? undefined };
}

export default async function RepoPage({ params }: Props) {
  const { owner, name } = await params;
  // Fire all requests in parallel — no request waterfall
  const [repo, languages, contributors] = await Promise.all([
    loadRepo(owner, name),
    getLanguages(owner, name).catch(() => ({})),
    getContributors(owner, name).catch(() => []),
  ]);

  const stats = [
    { label: "Stars", value: formatNumber(repo.stargazers_count) },
    { label: "Forks", value: formatNumber(repo.forks_count) },
    { label: "Open issues", value: formatNumber(repo.open_issues_count) },
    { label: "License", value: repo.license?.spdx_id ?? "—" },
  ];

  return (
    <div className="animate-fade-in space-y-8">
      <Link href="/" className="text-sm text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100">
        ← Back
      </Link>

      <header className="flex items-start justify-between gap-4">
        <div className="flex items-center gap-4">
          <Image src={avatarUrl(repo.owner.avatar_url, 56)} alt="" width={56} height={56} unoptimized className="rounded-full" />
          <div>
            <h1 className="text-2xl font-bold tracking-tight">{repo.full_name}</h1>
            <p className="mt-1 text-zinc-600 dark:text-zinc-400">{repo.description}</p>
          </div>
        </div>
        <FavoriteButton fullName={repo.full_name} className="text-2xl" />
      </header>

      <dl className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        {stats.map((s) => (
          <div key={s.label} className="rounded-xl border border-zinc-200 p-4 dark:border-zinc-800">
            <dt className="text-xs text-zinc-500">{s.label}</dt>
            <dd className="mt-1 text-xl font-semibold">{s.value}</dd>
          </div>
        ))}
      </dl>

      <section>
        <h2 className="mb-3 font-semibold">Languages</h2>
        <LanguageBar languages={languages} />
      </section>

      {repo.topics.length > 0 && (
        <section className="flex flex-wrap gap-2">
          {repo.topics.map((t) => (
            <Link
              key={t}
              href={`/?q=topic:${t}`}
              className="rounded-full bg-brand-500/10 px-3 py-1 text-xs text-brand-600 hover:bg-brand-500/20 dark:text-brand-500"
            >
              {t}
            </Link>
          ))}
        </section>
      )}

      {contributors.length > 0 && (
        <section>
          <h2 className="mb-3 font-semibold">Top contributors</h2>
          <ul className="flex flex-wrap gap-3">
            {contributors.map((c) => (
              <li key={c.login}>
                <a href={c.html_url} target="_blank" rel="noreferrer" title={`${c.login} · ${c.contributions} commits`}>
                  <Image src={avatarUrl(c.avatar_url, 40)} alt={c.login} width={40} height={40} unoptimized className="rounded-full ring-2 ring-transparent hover:ring-brand-500" />
                </a>
              </li>
            ))}
          </ul>
        </section>
      )}

      <footer className="flex flex-wrap items-center gap-4 border-t border-zinc-200 pt-6 text-sm text-zinc-500 dark:border-zinc-800">
        <span>Created {timeAgo(repo.created_at)}</span>
        <span>Last push {timeAgo(repo.pushed_at)}</span>
        <a
          href={repo.html_url}
          target="_blank"
          rel="noreferrer"
          className="ml-auto rounded-md bg-zinc-900 px-4 py-2 font-medium text-white hover:bg-zinc-700 dark:bg-zinc-100 dark:text-zinc-900"
        >
          View on GitHub ↗
        </a>
      </footer>
    </div>
  );
}
