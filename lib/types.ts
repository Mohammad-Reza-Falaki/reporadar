// Shared by server AND client code, so it must NOT import "server-only".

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

export const PER_PAGE = 12;
// GitHub only serves the first 1,000 search results
export const MAX_PAGE = Math.floor(1000 / PER_PAGE);

export const SORT_VALUES = ["stars", "forks", "updated"] as const;
export type Sort = (typeof SORT_VALUES)[number];
