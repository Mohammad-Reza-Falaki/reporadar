import Image from "next/image";
import Link from "next/link";
import type { Repo } from "@/lib/types";
import { avatarUrl, formatNumber, languageColor, timeAgo } from "@/lib/utils";
import { FavoriteButton } from "./favorite-button";

export function RepoCard({ repo }: { repo: Repo }) {
  return (
    <article className="animate-fade-in flex flex-col rounded-xl border border-zinc-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md dark:border-zinc-800 dark:bg-zinc-900">
      <div className="flex items-start justify-between gap-2">
        <Link href={`/repo/${repo.owner.login}/${repo.name}`} className="flex min-w-0 items-center gap-3">
          <Image
            src={avatarUrl(repo.owner.avatar_url, 36)}
            alt=""
            width={36}
            height={36}
            unoptimized
            className="rounded-full"
          />
          <div className="min-w-0">
            <p className="truncate text-xs text-zinc-500">{repo.owner.login}</p>
            <h2 className="truncate font-semibold text-brand-600 hover:underline dark:text-brand-500">
              {repo.name}
            </h2>
          </div>
        </Link>
        <FavoriteButton fullName={repo.full_name} />
      </div>

      <p className="mt-3 line-clamp-3 flex-1 text-sm text-zinc-600 dark:text-zinc-400">
        {repo.description ?? "No description provided."}
      </p>

      <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-zinc-500">
        {repo.language && (
          <span className="flex items-center gap-1.5">
            <span className="size-2.5 rounded-full" style={{ background: languageColor(repo.language) }} />
            {repo.language}
          </span>
        )}
        <span>★ {formatNumber(repo.stargazers_count)}</span>
        <span>⑂ {formatNumber(repo.forks_count)}</span>
        <span className="ml-auto" suppressHydrationWarning>
          Updated {timeAgo(repo.pushed_at)}
        </span>
      </div>
    </article>
  );
}
