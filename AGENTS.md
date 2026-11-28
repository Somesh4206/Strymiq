# AGENTS.md — Conventions for AI Coding Agents

## Project Overview

Strymiq is a legal TV-show discovery, tracking, and recommendation hub. It is a Next.js 16 App
Router app served from a single `/` route, with all "pages" implemented as hash routes
(`#/browse`, `#/show/82`, `#/watchlist`, ...) inside one client-side SPA shell. The UI is
Tailwind CSS 4 plus shadcn/ui, the database is Prisma + SQLite, all show data comes from the TVMaze
REST API strictly through a server-side proxy at `/api/tvmaze` (55-minute cache, retry/backoff,
path allowlist), and auth is local email/password with scrypt hashes and httpOnly cookie sessions
(a sandbox drop-in for Supabase Auth in production; see `docs/supabase-schema.sql`).

**Legal red lines — never cross these:** Strymiq is metadata-only. No streaming, hosting, proxying,
or embedding of TV episodes; no torrent, magnet, or download links; no scraping of streaming
provider sites; no unlicensed video content of any kind. The only embedded video is the official
YouTube trailer, and the only "Where to Watch" affordances are external links (official site,
JustWatch directory search, TVMaze page). TVMaze data must always be credited and fetched only
through the proxy.

## Commands

| Command | Purpose |
| --- | --- |
| `bun run dev` | Start the dev server. **Port 3000 only** — the service worker, manifest, and local proxying expect it. |
| `bun run lint` | ESLint over the repo. |
| `bunx tsc --noEmit` | Type-check without emitting. |
| `bun run db:push` | Push `prisma/schema.prisma` to the SQLite file (fast iteration; DB content is disposable sandbox data). |
| `bun run db:generate` | Regenerate the Prisma client after editing the schema. |

**Never run `bun run build` or `bun run start`.** The workspace serves the app via the dev server;
the standalone build step exists only for deployment (documented in README.md) and can break the
sandbox environment.

## Architecture Map

- **Entry:** `src/app/page.tsx` renders `StrymiqApp` (`src/components/app/StrymiqApp.tsx`) — the
  only Next.js page.
- **Routing:** `src/hooks/useHashRoute.ts` parses `#/path?query` into segments + query params.
  `StrymiqApp` switches on the first segment and renders the matching view, with `IdRoute` guards
  for `#/show/:id`-style routes and a styled 404 for unknown routes. **To add a page, add a hash
  route case in the `StrymiqApp` switch — never a new file under `src/app/`.**
- **API routes:** everything under `src/app/api/*` (`tvmaze`, `auth`, `watchlist`, `reviews`,
  `follows`, `lists`, `activity`, `users`, `profile`, `reports`). Route handlers return JSON and
  shape errors as `{ "error": string }` (plus `offline: true` when TVMaze is unreachable).
- **Contexts (mount order matters):** `AuthProvider` -> `PrefsProvider` -> `WatchlistProvider`,
  exactly as wrapped in `StrymiqApp`. Watchlist depends on Auth (cloud sync on sign-in); keep that
  nesting order if you ever re-wrap.
- **Client data flow:** views/hooks -> `src/api/tvmaze.ts` (TVMaze facade) or direct endpoint calls
  -> `src/api/httpClient.ts` (fetch wrapper with TTL memory cache, in-flight dedupe,
  AbortController support) -> own `/api/*` routes. `src/api/endpoints.ts` is the single URL map.
- **Server TVMaze flow:** `src/app/api/tvmaze/route.ts` (rate limit, param forwarding) ->
  `src/lib/tvmaze-server.ts` (path allowlist, 55-min in-memory cache, dedupe, retry/backoff on
  429/5xx, 12 s timeout via node:https). Constants live in `src/lib/constants.ts`.
- **Offline behavior:** the proxy answers `503 { offline: true }`; `src/api/tvmaze.ts` then serves
  the bundled snapshot from `src/lib/mock-data.ts` and sets `offline: true` on the result. Views
  surface an offline banner/flag — treat that as expected behavior, not an error.
- **Auth/session:** route handlers call `getSessionUser()` from `src/lib/auth-server.ts`; sessions
  are httpOnly cookies (`strymiq_session`). DB access goes through the Prisma client in
  `src/lib/db.ts`.
- **Moderation:** reports flow through `/api/reports` and call `maybeAutoHide` in
  `src/lib/moderation.ts` (auto-hide reviews/comments at 3 distinct reports; lists are manual).

## Conventions

- TypeScript, strict-ish; shared types live in `src/lib/types.ts` — extend it instead of
  redeclaring shapes inline.
- `"use client"` at the top of every interactive component; the entire app runs client-side.
- Use shadcn/ui primitives from `src/components/ui` and **lucide-react** icons.
- Toasts: `import { toast } from "sonner"` and call `toast(...)` (the Toaster is mounted in
  `src/app/layout.tsx`). Do not introduce another toast system.
- **No emojis in UI text.**
- **No new colors.** Use the existing palette via Tailwind tokens — `bg-background` (#0B0F19),
  `bg-card` (#141A26), `bg-primary` (#7C3AED), `text-foreground` (#F8FAFC), `text-muted-foreground`
  (#94A3B8), `border-border` (#1E293B) — and existing accent utilities. Do not add hex values.
- Memoize card and rail components (`React.memo`, `useMemo`) — they render in long lists.
- Show images go through `PosterImage` (`src/components/show/PosterImage.tsx`) with an aspect
  ratio — never a raw `<img>` for posters.
- **Sanitize all TVMaze HTML** with `sanitizeSummary` from `src/utils/sanitize.ts`. TVMaze
  summaries arrive as HTML and are never rendered raw. Same for any third-party text.
- **Validate every localStorage read** with the validators in `src/utils/storage.ts` (e.g.
  `validateWatchlistArray`) and use the keys from `STORAGE_KEYS` in `src/lib/constants.ts`.
  Corrupted storage must be ignored, never crash the app.
- Every fetch hook uses an `AbortController` to cancel stale requests (`useFetch` in
  `src/hooks/useFetch.ts` already does this — build on it).
- Search inputs debounce at 400 ms (`SEARCH_DEBOUNCE_MS` / `useDebounce`).
- Each module starts with a short JSDoc header explaining its role, matching existing files.
- Toast messages and empty states should be plain, human sentences; error states come from
  `feedback/StateViews` where possible.

## Data Rules

- **TVMaze only through `/api/tvmaze`.** Never fetch `api.tvmaze.com` from the browser, and never
  add new upstream hosts. Poster images from `static.tvmaze.com` in `<img>`/`PosterImage` are fine
  (the service worker caches them).
- Respect cache TTLs: the server proxy caches at most 55 minutes (TVMaze's guidance is 60); client
  TTLs are set per endpoint in `src/api/tvmaze.ts` — do not raise them past the server TTL.
- Keep the `{ data, offline }` result shape from `src/api/tvmaze.ts` and handle the `offline` flag
  in new views (offline banner + snapshot data, no crash).
- All Prisma access happens in route handlers via `src/lib/db.ts`; never import the Prisma client
  into client components.
- New user-generated content must escape HTML (`escapeHtmlText` in `src/utils/sanitize.ts`) before
  storage, mirroring existing reviews/comments handling.
- If you add a reportable entity, route reports through `/api/reports` and extend
  `maybeAutoHide` in `src/lib/moderation.ts` — do not invent parallel moderation logic.

## PROHIBITED Patterns (absolute)

- No streaming, proxying, or embedding of TV episodes or other unlicensed video — ever.
- No torrent, magnet, or download links of any kind.
- No scraping of streaming provider sites for availability or pricing.
- No API keys, secrets, or service-role tokens in frontend code.
- No `dangerouslySetInnerHTML` with raw TVMaze (or any third-party API) HTML — use
  `sanitizeSummary`.
- No new page routes under `src/app/` — the single `/` route is the app; add hash routes in
  `StrymiqApp` instead.
- No server actions — use the JSON API routes under `src/app/api`.
- No test files, test runners, or specs (workspace rule).
- No NextAuth — local auth already exists (`src/lib/auth-server.ts`); `next-auth` may appear in
  `package.json` from the template but is unused. Production auth is Supabase Auth.
- No new state-management libraries — React Context + hooks only.
- Do not edit files in `src/components/ui` (shadcn/ui primitives — treat as generated).
- Do not touch the `examples/` or `skills/` folders.

## Testing Workflow (no test files — verification is manual)

1. `bun run lint` — must pass.
2. `bunx tsc --noEmit` — must pass.
3. Manual QA in the browser at `http://localhost:3000` (quick pass):
   - Home (`#/`): hero and rails render; open a card.
   - Browse (`#/browse`): set a genre filter and confirm the URL updates and survives a reload.
   - Search: type a query, confirm suggestions appear after ~400 ms.
   - Details (`#/show/82`): tabs (episodes/cast/images) load; Where to Watch links open external
     pages in a new tab.
   - Watchlist: add a show, set progress, refresh — it persists; guest entries merge on sign-in.
   - Visit `#/does-not-exist` — the styled 404 view renders.
   - Toggle the theme and tab through the header — focus outlines and skip-link work.
4. If TVMaze is unreachable during QA, the offline fallback (banner + snapshot catalogue) is the
   expected behavior — verify it renders rather than reporting it as a failure.

## File Map

| Path | What it is |
| --- | --- |
| `src/app/page.tsx` | The single Next.js route; renders `StrymiqApp`. |
| `src/app/layout.tsx` | Root layout: fonts, ThemeProvider (dark default), Toaster, SW registration. |
| `src/app/api/tvmaze/route.ts` | TVMaze proxy: client rate limit, cache headers, error mapping. |
| `src/app/api/auth/route.ts` | Action-based auth: signup / signin / signout / password / forgot / reset. |
| `src/app/api/watchlist/route.ts` | Watchlist CRUD (cloud side of the merge). |
| `src/app/api/reviews/route.ts` | Reviews, likes, comments. |
| `src/app/api/follows/route.ts` | Follow / unfollow. |
| `src/app/api/lists/route.ts` | Curated show lists + items. |
| `src/app/api/activity/route.ts` | Combined activity feed. |
| `src/app/api/users/route.ts` | User directory / public profile data. |
| `src/app/api/profile/route.ts` | Own profile and prefs. |
| `src/app/api/reports/route.ts` | Moderation reports. |
| `src/components/app/StrymiqApp.tsx` | SPA shell: hash-route switch, context providers, 404 view. |
| `src/components/app/RegisterServiceWorker.tsx` | Service worker registration. |
| `src/components/layout/` | Header (search, theme toggle, notification bell, profile menu) and Footer. |
| `src/components/home/` `browse/` `search/` `details/` | Discovery views. |
| `src/components/show/` | Reusable show widgets: cards, rails, grid, PosterImage, TrailerModal, RatingStars, WhereToWatch, EpisodeList, CastCarousel, SimilarShows, GenreChips. |
| `src/components/watchlist/` | Watchlist/tracking UI incl. export/import. |
| `src/components/auth/` `profile/` | Account, profile, settings views. |
| `src/components/social/` | ReviewsSection, ListsView, ActivityFeed. |
| `src/components/notifications/` | NotificationCenter (bell + dropdown). |
| `src/components/feedback/` | Skeletons and error/empty/offline state views. |
| `src/components/ui/` | shadcn/ui primitives — do not edit. |
| `src/context/AuthContext.tsx` | Session state, sign in/out, user DTO. |
| `src/context/PrefsContext.tsx` | Taste prefs (genres, language, rating floor) with localStorage. |
| `src/context/WatchlistContext.tsx` | Guest localStorage + cloud sync + conflict-safe merge. |
| `src/hooks/useHashRoute.ts` | Hash router: parse, navigate, `hashHref`. |
| `src/hooks/useFetch.ts` | Fetch state with AbortController and offline flag. |
| `src/hooks/useCatalogue.ts` | Shared catalogue pool (pages of 250 shows, Load More). |
| `src/hooks/useDebounce.ts` `useLocalStorage.ts` `useInfiniteScroll.ts` `useMediaQuery.ts` `useDocumentTitle.ts` | Supporting hooks. |
| `src/api/httpClient.ts` | Fetch wrapper: TTL cache, dedupe, abort, ApiError. |
| `src/api/tvmaze.ts` | TVMaze facade + offline fallback to mock data. |
| `src/api/endpoints.ts` | Endpoint map for own API + TVMaze paths. |
| `src/lib/tvmaze-server.ts` | Server TVMaze client: allowlist, cache, retry/backoff. |
| `src/lib/auth-server.ts` | scrypt hashing, session cookies, `getSessionUser`. |
| `src/lib/recommendations.ts` | Rules-based recommendation engine + explanations. |
| `src/lib/moderation.ts` | Report-driven auto-hide (threshold 3). |
| `src/lib/mock-data.ts` | Offline fallback catalogue snapshot (TVMaze data, credited). |
| `src/lib/constants.ts` | App constants: storage keys, genres, statuses, cache TTL. |
| `src/lib/types.ts` | Shared TypeScript types. |
| `src/lib/db.ts` | Prisma client singleton. |
| `src/utils/storage.ts` | localStorage validators + versioned writes. |
| `src/utils/sanitize.ts` | `sanitizeSummary`, `excerpt`, `escapeHtmlText`. |
| `src/utils/format.ts` `notification-utils.ts` | Formatters and notification helpers. |
| `prisma/schema.prisma` | Data models (SQLite sandbox). |
| `docs/supabase-schema.sql` | Production Supabase schema + RLS policies. |
| `public/sw.js` | Service worker: network-first shell, cache-first images. |
| `public/manifest.webmanifest` | PWA manifest. |
