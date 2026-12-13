import "server-only";

const API = "https://api.github.com";

export type Repo = {
  id: number;
  name: string;
  full_name: string;
  html_url: string;
  description: string | null;
  stargazers_count: number;
  forks_count: number;
  open_issues_count: number;
  language: string | null;
  topics: string[];
  license: { spdx_id: string } | null;
  pushed_at: string;
  created_at: string;
  owner: { login: string; avatar_url: string };
  homepage: string | null;
  watchers_count: number;
};

export type Contributor = { login: string; avatar_url: string; html_url: string; contributions: number };

export type SearchResult = { total_count: number; items: Repo[] };

export class GitHubError extends Error {
  constructor(
    message: string,
    public status: number,
  ) {
    super(message);
    this.name = "GitHubError";
  }
}

async function gh<T>(path: string, revalidate = 300): Promise<T> {
  const res = await fetch(`${API}${path}`, {
    headers: {
      Accept: "application/vnd.github+json",
      "X-GitHub-Api-Version": "2022-11-28",
      ...(process.env.GITHUB_TOKEN && { Authorization: `Bearer ${process.env.GITHUB_TOKEN}` }),
    },
    // Cached by the Next.js data cache; refreshed in the background (ISR-style)
    next: { revalidate },
  });

  if (!res.ok) {
    const rateLimited = res.status === 403 || res.status === 429;
    throw new GitHubError(
      rateLimited
        ? "GitHub API rate limit reached. Add a GITHUB_TOKEN or try again in a few minutes."
        : res.status === 404
          ? "Not found"
          : `GitHub API error (${res.status})`,
      res.status,
    );
  }
  return res.json() as Promise<T>;
}

export type SearchParams = {
  q?: string;
  language?: string;
  sort?: "stars" | "forks" | "updated";
  page?: number;
};

export const PER_PAGE = 12;

export function searchRepos({ q, language, sort = "stars", page = 1 }: SearchParams) {
  const parts = [q?.trim() || "stars:>1000", language && `language:"${language}"`].filter(Boolean);
  const params = new URLSearchParams({
    q: parts.join(" "),
    sort,
    order: "desc",
    per_page: String(PER_PAGE),
    page: String(page),
  });
  return gh<SearchResult>(`/search/repositories?${params}`);
}

export const getRepo = (owner: string, name: string) =>
  gh<Repo>(`/repos/${encodeURIComponent(owner)}/${encodeURIComponent(name)}`, 600);

export const getLanguages = (owner: string, name: string) =>
  gh<Record<string, number>>(
    `/repos/${encodeURIComponent(owner)}/${encodeURIComponent(name)}/languages`,
    3600,
  );

export const getContributors = (owner: string, name: string) =>
  gh<Contributor[]>(
    `/repos/${encodeURIComponent(owner)}/${encodeURIComponent(name)}/contributors?per_page=12`,
    3600,
  );
