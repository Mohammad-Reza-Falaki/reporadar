# RepoRadar

Discover and track trending open-source repositories. A small front-end project built with the current Next.js stack and the public GitHub REST API.

**Live demo:** https://reporadar-peach.vercel.app/

![RepoRadar screenshot](docs/screenshot.png)

## Features

- **Search, filter and sort** repositories by keyword, language (chips) and stars, forks or last update. Search is debounced and paginated.
- **Shareable state.** All filters live in the URL, so every view can be bookmarked or sent to someone, and the Back button works.
- **Repository detail pages** with stats, a language breakdown, topics and top contributors, plus dynamic page titles for SEO.
- **Favorites** saved in the browser and kept in sync across components and tabs.
- **Dark mode** that follows the system setting, remembers your choice and loads without a flash.
- **Loading, error and 404 states**, including skeleton screens while data loads.
- **Responsive layout** from phone to desktop.

## Tech stack

| Area      | Technology                                                                                  |
| --------- | ------------------------------------------------------------------------------------------- |
| Framework | Next.js 16 (App Router, Turbopack), React 19                                                |
| Language  | TypeScript (strict mode)                                                                    |
| Styling   | Tailwind CSS v4                                                                             |
| Data      | Static shell with revalidation, cached API routes, client-side fetching with TanStack Query |
| Quality   | ESLint (flat config), `tsc --noEmit`                                                        |
| Hosting   | Vercel                                                                                      |

## Getting started

Requires Node.js 20.9 or newer.

```bash
git clone https://github.com/Mohammad-Reza-Falaki/reporadar.git
cd reporadar
npm install
cp .env.example .env.local   # optional, see below
npm run dev
```

Open http://localhost:3000.

### GitHub token (optional)

Without a token, GitHub allows 60 API requests per hour per IP address. A token raises that to 5,000. Create one at https://github.com/settings/tokens with **no scopes** (the app only reads public data), then add it to `.env.local`:

```
GITHUB_TOKEN=your_token_here
```

The token is read on the server only. It is never sent to the browser, and `.env.local` is git-ignored.

### Scripts

| Command             | Purpose                                            |
| ------------------- | -------------------------------------------------- |
| `npm run dev`       | Start the development server                       |
| `npm run build`     | Create a production build                          |
| `npm run start`     | Serve the production build                         |
| `npm run lint`      | Run ESLint                                         |
| `npm run typecheck` | Run the TypeScript compiler without emitting files |

## Project structure

```text
app/
  layout.tsx                      Root layout, header, theme script
  page.tsx                        Home page: search results (Server Component)
  loading.tsx, error.tsx, not-found.tsx
  repo/[owner]/[name]/page.tsx    Repository detail page (dynamic route)
  favorites/page.tsx              Favorites list (Client Component)
  api/repos/[owner]/[name]/route.ts   Route Handler that proxies GitHub
components/                       RepoCard, SearchControls, Pagination, ...
lib/
  github.ts                       Typed, cached GitHub API client (server-only)
  favorites.ts                    localStorage store via useSyncExternalStore
  utils.ts                        Formatting helpers
```

## Design decisions

- **Server Components by default.** Only interactive parts (search controls, favorite button, theme toggle, favorites page) are Client Components, which keeps the JavaScript sent to the browser small.
- **Static shell, client-side results.** The home page is prerendered and served from the CDN. Results load in the browser from a cached `/api/search` route, so traffic spikes and crawlers cause very little server work.
- **URL as the source of truth for search.** Filters live in the query string, so views are shareable and the Back button works.
- **One data layer.** `lib/github.ts` is `server-only`, so the token cannot leak into client code. It adds typed responses, friendly rate-limit errors and per-endpoint cache times.
- **Parallel requests.** The detail page loads the repository, languages and contributors with `Promise.all`, and treats the optional ones as non-fatal.
- **`useSyncExternalStore` for favorites.** This avoids hydration mismatches with `localStorage` and keeps every heart button in sync.
