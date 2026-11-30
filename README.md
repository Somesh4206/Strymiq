<div align="center">

<img src="docs/assets/logo-wordmark.svg" width="430" alt="Strymiq" />

### Discover · Track · Watch — the legal way.

**Strymiq** is an interactive media &amp; TV discovery hub: find your next favorite show,
track what you watch, rate &amp; review, follow friends, and play trailers and public-domain
movies **without ever leaving the app**.

[![Next.js 16](https://img.shields.io/badge/Next.js%2016-App%20Router-black?logo=next.js&logoColor=white)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Tailwind CSS 4](https://img.shields.io/badge/Tailwind%20CSS-4-38BDF8?logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![shadcn/ui](https://img.shields.io/badge/shadcn%2Fui-New%20York-e879f9)](https://ui.shadcn.com/)
[![Prisma](https://img.shields.io/badge/Prisma-SQLite%20%2F%20Postgres-2D3748?logo=prisma&logoColor=white)](https://www.prisma.io/)
[![PWA](https://img.shields.io/badge/PWA-installable-5A0FC8?logo=pwa&logoColor=white)](https://web.dev/progressive-web-apps/)
[![Powered by TVMaze](https://img.shields.io/badge/data%20%2B%20images-TVMaze-7C3AED?link=https://www.tvmaze.com/api)](https://www.tvmaze.com/api)

<br />

<img src="docs/screenshots/demo-tour.gif" width="820" alt="Strymiq in motion — home rails, in-app trailer player, browse, show details and watchlist" />

<sub>A 45-second tour: home hero &amp; rails → in-app trailer player → browse filters → show details → watchlist.</sub>

</div>

---

## ✨ Highlights

|  | Feature |
| --- | --- |
| 🔍 | **Discovery** — hero carousel, curated rails, URL-shareable browse filters, live debounced search, airing schedule |
| 🌌 | **Universe Map** — NotebookLM-style interactive story graphs: how movies & series link through shared characters, sequels, post-credit setups and multiverse crossings, plus a personalized watch roadmap |
| 🎬 | **In-app trailers** — official YouTube trailers resolve server-side and play inside a modal; nothing ever opens outside the app |
| 🍿 | **Free-to-watch movies** — a rights-verified public-domain movie catalogue streamed via HLS / Internet Archive embeds |
| 📺 | **Your Jellyfin, integrated** — episodes matched from your own server and played in a custom full-screen player with seek/volume/skip controls |
| ✅ | **Watchlist &amp; tracking** — five statuses, per-show progress bars, star ratings, notes, JSON export/import, guest mode with conflict-safe merge on sign-in |
| 🧠 | **Explainable recommendations** — a rules-based engine with human-readable "because you watched…" reasons |
| 💬 | **Social** — spoiler-aware reviews, likes, threaded comments, follows, activity feed, curated drag-and-drop lists, community moderation |
| 🔔 | **Notifications** — the bell intersects today's schedule with your watchlist |
| 📴 | **PWA + offline** — installable app shell, cache-first artwork, bundled fallback catalogue keeps everything demoable |
| 🌗 | **Dark &amp; light themes**, fully responsive, keyboard-friendly, ARIA-labelled throughout |

---

## 🖼️ Screenshots

| Home — featured hero | Home — rails &amp; genres |
| :---: | :---: |
| <img src="docs/screenshots/01-home-hero.png" width="410" alt="Strymiq home with featured show hero banner" /> | <img src="docs/screenshots/02-home-rails.png" width="410" alt="Curated show rails and genre chips" /> |

| In-app trailer player | Show details |
| :---: | :---: |
| <img src="docs/screenshots/04-trailer-player.png" width="410" alt="Trailer playing inside a modal dialog" /> | <img src="docs/screenshots/05-show-details.png" width="410" alt="Show detail page with backdrop and metadata" /> |

| Episodes &amp; seasons | Browse with filters |
| :---: | :---: |
| <img src="docs/screenshots/06-show-details-episodes.png" width="410" alt="Episode and season browser" /> | <img src="docs/screenshots/08-browse-filters.png" width="410" alt="Browse view with genre, language and status filters" /> |

| Browse results grid | Movies — free to watch |
| :---: | :---: |
| <img src="docs/screenshots/09-browse-grid.png" width="410" alt="Browse results poster grid" /> | <img src="docs/screenshots/10-movies-page.png" width="410" alt="Public-domain movie catalogue" /> |

| Light mode | Watchlist |
| :---: | :---: |
| <img src="docs/screenshots/11-dark-mode.png" width="410" alt="Strymiq in light mode" /> | <img src="docs/screenshots/13-watchlist.png" width="410" alt="Personal watchlist with statuses and progress" /> |

| Universe Explorer | Universe Map — interactive graph |
| :---: | :---: |
| <img src="docs/screenshots/16-universe-explorer.png" width="410" alt="Universe Explorer landing with the Marvel Cinematic Universe card" /> | <img src="docs/screenshots/17-universe-graph.png" width="410" alt="MCU universe map — nodes, typed edges, legend and minimap" /> |

| Universe Map — connection details | Universe Map — tree & roadmap |
| :---: | :---: |
| <img src="docs/screenshots/18-universe-sidebar.png" width="410" alt="Title sidebar with typed, spoiler-gated connections" /> | <img src="docs/screenshots/20-universe-roadmap.png" width="410" alt="Watch roadmap with Essential/Recommended/Optional priorities and progress" /> |

---

## 📖 Table of Contents

- [About](#about)
- [Tech Stack](#tech-stack)
- [Architecture](#architecture)
- [Getting Started](#getting-started)
- [Environment Variables](#environment-variables)
- [Project Structure](#project-structure)
- [How It Stays Legal](#how-it-stays-legal)
- [API Attribution](#api-attribution)
- [Deployment](#deployment)
- [QA Checklist](#qa-checklist)
- [Known Limitations](#known-limitations)
- [Future Improvements](#future-improvements)

---

## About

Strymiq is a legal TV-show discovery, tracking, and recommendation web app. It helps you find
something to watch, track what you are watching, rate and review shows, follow other viewers, and
get notified when shows on your watchlist air. Strymiq deals exclusively in **metadata** from
TVMaze — cast, episodes, schedules, artwork, ratings — plus pointers to legal places to watch.
Playback comes from two deliberately clean sources: a **rights-verified public-domain movie
catalogue** (reviewed per-item, see [How It Stays Legal](#how-it-stays-legal)) and, for episodes,
**your own Jellyfin server** — Strymiq only ever plays files the operator already owns and hosts
themselves.

All show data is provided by the [TVMaze API](https://www.tvmaze.com/api) and is fetched exclusively
through a server-side proxy (never directly from the browser), with TVMaze's caching guidance and
rate limits respected.

---

## Features

### Universe Map (story-universe graphs)

A NotebookLM-style knowledge graph for story universes — currently featuring the **Marvel
Cinematic Universe** centred on *Avengers: Doomsday* (`#/universe/mcu`):

- **Graph view** — an interactive, pannable/zoomable map (React Flow) with a radial
  cluster-aware layout: the focus title at the centre, direct connections on the inner ring
  grouped by storyline (Multiverse Saga, New Avengers, X-Men, Wakanda, Vision & Wanda, ...),
  wider context on the outer ring
- **Typed connections** — every edge explains *why* two titles are linked: direct sequel,
  spin-off, shared character, story reference, post-credit setup, cameo, multiverse crossing,
  timeline link, easter egg or fan theory — each with its own colour, line style and weight
- **Confidence levels** — confirmed, likely and unverified links are visually distinct
  (unverified connections render dashed and dimmed); speculation is never presented as fact
- **Spoiler protection** — connection explanations with mild/major spoilers stay hidden
  behind an explicit reveal control
- **Character nodes** — recurring characters (Loki, Vision, Wanda, Wolverine, ...) with
  appearance edges that light up when selected, plus an "appears in" list per character
- **Tree view** — the same universe as collapsible storyline branches rooted at the focus
  title, with connection badges and watched toggles
- **Watch Roadmap** — a practical viewing sequence for the selected focus title:
  Essential / Recommended / Optional priorities, human-readable reasons, per-title watched
  toggles and a universe-progress bar; curated roadmaps ship with the seed data, and any
  other focus auto-derives one transparently from the connection graph
- **Focus selector + shareable state** — re-centre the map on any title; the focus and view
  mode live in the URL (`#/universe/mcu?focus=avengers-doomsday&view=roadmap`)
- **Deep links** — series nodes link into Strymiq's existing TVMaze-powered show pages;
  series posters are lazily enriched from TVMaze server-side
- Universe data is editorial (seeded via `bun run seed:universe`), modelled in Prisma
  (`Universe`, `UniverseMedia`, `UniverseCharacter`, `UniverseConnection`,
  `UniverseRoadmapItem`) and served from `/api/universe` — never trusted from the browser

### Discovery

- Home hero plus curated rails (trending, top rated, by genre) built from a shared catalogue pool
- Browse with filters for genre, language, status, rating, and premiere date — **all filter state
  lives in the URL** (`#/browse?genres=Drama&sort=rating`), so views are shareable and
  refresh-safe
- Live search with 400 ms debounce, search suggestions, and recent-search history
- "Load more" catalogue pagination that grows the client-side pool on demand
- Airing schedule (today's episodes) intersected with your watchlist

### Show Details

- Full detail page per show (`#/show/82`): summary, genres, ratings, runtime, network, air schedule
- Tabs for episodes, seasons, cast, and image gallery
- Official **YouTube trailer** embed in a modal
- Similar-shows rail and genre chips for one-click discovery
- Next-episode badge for running shows
- **Where to Watch** section with legal external links: the show's official site, a JustWatch
  directory search, and the TVMaze page — no availability scraping, no embedded streams

### Streaming Playback

- **Movies (built-in catalogue)**: a rights-verified public-domain movie library (`#/movies`),
  ingested via CLI scripts with a human-reviewed `MediaRights` record per item — only
  `PUBLIC_DOMAIN_VERIFIED` / `LICENSED` / `AUTHORIZED` items are ever playable or listed. Playback
  is direct **HLS** from the operator's R2 bucket (hls.js + native Safari) or the official
  **Internet Archive embed player**; per-viewer resume positions are stored server-side
- **Episodes (your Jellyfin server)**: connect a Jellyfin instance in Settings → "Streaming
  library" (base URL + API key; key stored server-side, masked in the UI, validated live before
  saving). Every episode row gets a play button; the backend matches the TVMaze show name +
  season + episode number against the Jellyfin library (normalized titles) and hands the player
  the **direct static stream URL** (`/Videos/{id}/stream?static=true` — zero transcode)
- **Full-screen custom player**: shared component with custom controls (seek bar with buffered
  range, skip ±10 s, volume, fullscreen, auto-hiding controls, keyboard shortcuts),
  buffering/retry/error states, and "resuming from…" support for movies
- **Clean fallbacks**: an episode not on the Jellyfin server renders a friendly
  "Coming soon — not in your library" state; when no server is connected, the dialog points to
  Settings; playback never shows a broken player
- **Tracker integration**: when an episode finishes playing, a toast offers one-click
  "Mark watched" that folds it into the watchlist progress tracker

### Watchlist & Tracking

- Add shows with a status: Want to Watch / Watching / Completed / Paused / Dropped
- Per-show progress tracking (current season / episode vs. total episodes) with a progress bar
- Personal 1–5 star ratings and free-text notes
- Watchlist sorting and filtering, with a per-show denormalized snapshot for instant rendering
- JSON **export / import** of the watchlist (portable across devices)

### Personalization & Recommendations

- Rules-based recommendation engine (no black boxes, no external AI) in
  `src/lib/recommendations.ts`
- Weighted signals: shared genres with seed shows (weight 3 per genre, capped), same primary
  language (1.5), same network/web channel (1.2), rating proximity to your taste (up to 1.5),
  still-running (0.5), same decade as a seed (0.5)
- Exclusions: already-tracked shows, recently viewed, excluded genres, minimum rating, language
  preference, and "only completed" mode
- Human-readable **explanations** for every recommendation ("because you watched …")
- Taste preferences (favorite genres, preferred language, rating floor) editable in settings

### Accounts & Sync

- Local email/password accounts using **scrypt** password hashing and **httpOnly cookie sessions**
  (30-day expiry)
- Password change and password reset flows (reset tokens stored server-side)
- **Guest mode first**: anonymous visitors get a full watchlist in `localStorage` (validated,
  versioned storage)
- **Conflict-safe merge**: on sign-in, the guest watchlist is merged with the cloud watchlist —
  per show, the newest edit wins — then local additions are pushed with a debounced sync
  (`syncState`: idle / syncing / error)

### Social

- Reviews with 1–5 stars, a **spoiler toggle**, likes, and threaded comments
- Follow other users and browse a combined **activity feed**
- Public profiles (`#/user/:id`) with public curated lists
- Curated show lists with drag-and-drop ordering and public/private visibility
- Moderation: user reports with **automatic hiding** of reviews/comments once enough distinct
  users report them (threshold 3 in `src/lib/moderation.ts`); lists are moderated manually

### Notifications

- In-app **notification center** (bell in the header) that intersects the TVMaze schedule with
  your watchlist: "an episode of a show you track airs today"
- Seen-state tracking so already-read notifications do not re-appear

### PWA

- Installable via `public/manifest.webmanifest` with icons and theme colors
- Service worker (`public/sw.js`): **network-first** app shell and API (nothing authenticated is
  served from cache), **cache-first with 24 h expiry** for TVMaze artwork on
  `static.tvmaze.com`
- Precached shell so the app opens instantly offline; data views then fall back to the bundled
  catalogue snapshot

### Performance & A11y

- Server-side response cache honoring TVMaze's 60-minute guidance (55-minute TTL) with request
  deduplication and client rate limiting
- Client-side fetch layer with TTL cache, in-flight dedupe, and `AbortController` cancellation in
  every fetch hook
- Offline fallback catalogue snapshot (`src/lib/mock-data.ts`) so every UI state stays demoable
- Memoized card/rail components for long lists; skeleton loading states; accessible skip-to-content
  link, keyboard-friendly navigation, and aria labels throughout
- Dark theme by default plus light mode via `next-themes`

---

## Tech Stack

| Layer | Technology |
| --- | --- |
| Framework | Next.js 16 (App Router, single `/` route) |
| Language | TypeScript |
| UI | Tailwind CSS 4, shadcn/ui, lucide-react icons, sonner toasts, framer-motion, @xyflow/react (universe graphs) |
| Routing | Hash-based SPA router (`src/hooks/useHashRoute.ts`): `#/browse`, `#/show/82`, ... |
| Data source | TVMaze REST API via server-side proxy `/api/tvmaze` (node:https) |
| Video streaming | Public-domain movies via R2 HLS / Internet Archive embeds; episodes via operator's Jellyfin (direct `static=true` MP4 streams) |
| Database | Prisma ORM + SQLite (`db/custom.db`); Supabase Postgres in production |
| Auth | Local scrypt + httpOnly cookie sessions (sandbox); Supabase Auth (production) |
| State | React Context (Auth, Prefs, Watchlist) + hooks — no external state library |
| PWA | `public/manifest.webmanifest` + `public/sw.js` |
| Theming | next-themes (dark default, light mode) |

Design palette:

| Token | Hex |
| --- | --- |
| Background | `#0B0F19` |
| Card | `#141A26` |
| Primary (violet) | `#7C3AED` |
| Text / foreground | `#F8FAFC` |
| Secondary / muted | `#94A3B8` |
| Border | `#1E293B` |

---

## Architecture

```text
+--------------------------------- Browser ---------------------------------+
|  /  (the single Next.js route)                                            |
|                                                                           |
|  useHashRoute  --->  StrymiqApp view switch  --->  Views                  |
|  (#/browse?...)      (src/components/app)         (Home, Browse, Search,  |
|                                                     Show Details,         |
|                                                     Watchlist, Social,    |
|                                                     Profile, Settings)    |
|                                                                           |
|  Contexts:  AuthProvider  ->  PrefsProvider  ->  WatchlistProvider        |
|  Hooks:     useFetch (AbortController), useCatalogue, useDebounce, ...    |
|  API client (src/api/httpClient.ts):  TTL cache + dedupe + abort          |
+------------------------------------+--------------------------------------+
                                     |  fetch (same-origin, cookies)
+------------------------------------v--------------------------------------+
|                        Next.js server (port 3000)                         |
|                                                                           |
|  /api/tvmaze ---- path allowlist + per-client rate limit (240/min)        |
|       |             in-memory cache (55-min TTL) + request dedupe         |
|       v                                                                   |
|  src/lib/tvmaze-server.ts -- node:https --> https://api.tvmaze.com        |
|  (retry w/ exponential backoff on 429/5xx, 12s timeout, 30MB body cap)    |
|                                                                           |
|  /api/auth   /api/watchlist   /api/reviews   /api/follows   /api/lists   |
|  /api/activity   /api/users   /api/profile   /api/reports                |
|       |                                                                   |
|       +--> Prisma --> SQLite (db/custom.db)   [sandbox auth]              |
|            production: Supabase Postgres + Supabase Auth                  |
|            (docs/supabase-schema.sql, RLS policies)                       |
|                                                                           |
|  /api/jellyfin, /api/jellyfin/match ---- src/lib/jellyfin.ts             |
|       |            config in AppSetting (DB) or JELLYFIN_* env           |
|       |            episode index mirror (5-min TTL) + title matching     |
|       +--> operator's Jellyfin server (/System/Info probe, /Items,       |
|            /Videos/{id}/stream?static=true direct playback)              |
|                                                                           |
|  /api/playback/[mediaId], /api/playback/progress ---- src/lib/           |
|       playback-auth.ts + video-rights.ts (rights enforcement, resume)    |
+---------------------------------------------------------------------------+
```

Key flow details:

- The browser **never** calls `api.tvmaze.com` directly. All TVMaze traffic is funneled through
  `/api/tvmaze`, which enforces a strict path allowlist (blocking SSRF-style upstream calls),
  forwards only allowlisted query params, caches responses for 55 minutes (under TVMaze's
  60-minute guidance), deduplicates concurrent identical calls, and retries with exponential
  backoff on HTTP 429 (respecting `Retry-After` when present) and 5xx responses.
- **Jellyfin episode playback**: the API key never reaches the browser bundle — it lives in
  `AppSetting` rows (or server env). `/api/jellyfin/match` resolves a TVMaze show + season +
  episode against a cached mirror of the Jellyfin episode index (normalized titles —
  case/diacritics/leading "the" insensitive) and returns the direct stream URL for that item.
  Localhost sources are rewritten to gateway-relative URLs (`/Videos/…?XTransformPort=…`) so
  dev/mock playback stays same-origin through the preview gateway; public HTTPS servers are
  returned as absolute URLs. The service worker explicitly bypasses `/Videos/` and
  `/api/playback` — streams and tokens are never cached.
- **Movie playback** authorization goes through `/api/playback/[mediaId]`, which resolves the
  media item from Strymiq's own database (a browser-supplied provider UID is never accepted as
  authorization), enforces the rights + asset status policy, and returns the HLS manifest or
  archive embed URL plus the signed-in viewer's resume position.
- When TVMaze is unreachable, the proxy responds `503 { offline: true }` and the client facade
  (`src/api/tvmaze.ts`) transparently falls back to the bundled snapshot catalogue, flagging the
  UI as offline.
- The hash router keeps URLs shareable and back/forward friendly without additional Next.js pages,
  and SSR always renders the `/` route so there is no hydration mismatch.

---

## Getting Started

Prerequisites: [Bun](https://bun.sh) (runtime and package manager) and Node.js 18+.

```bash
# 1. Install dependencies
bun install

# 2. Configure the environment (see Environment Variables below)
cp .env.example .env
# then edit .env and set DATABASE_URL

# 3. Create the SQLite database from the Prisma schema
bun run db:push

# 4. Seed the Universe Map (Marvel Cinematic Universe graph)
bun run seed:universe

# 5. Start the dev server (port 3000)
bun run dev

# 6. Lint
bun run lint
```

The app is served at `http://localhost:3000`. The dev server always uses port 3000; the PWA
service worker and the local Caddy setup expect it.

Other useful scripts: `bun run db:generate` (regenerate the Prisma client after schema edits),
`bun run db:migrate` and `bun run db:reset` (Prisma migrations), `bun run seed:movies`
(public-domain movie catalogue) and `bun run seed:universe` (Universe Map editorial data).

---

## Environment Variables

| Variable | Required | Example | Description |
| --- | --- | --- | --- |
| `DATABASE_URL` | Yes | `file:./db/custom.db` | SQLite file path used by Prisma. Relative paths resolve from `prisma/`. |
| `NEXT_PUBLIC_SUPABASE_URL` | No | `https://xxxx.supabase.co` | Supabase project URL. Only needed when deploying with Supabase instead of local SQLite auth. |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | No | `eyJ...` | Supabase anon (public) key, safe to expose client-side. |
| `SUPABASE_SERVICE_ROLE_KEY` | No | `eyJ...` | Supabase service role key. Server-only; never expose to the browser. |
| `JELLYFIN_BASE_URL` | No | `https://xxx.trycloudflare.com` | Optional default Jellyfin streaming source (HTTPS; localhost allowed for dev). Can be set from Settings → Streaming library instead. |
| `JELLYFIN_API_KEY` | No | `0a1b2c…` | Jellyfin API key (Dashboard → API Keys). Server-side only; also settable via the Settings UI. |

See `.env.example` for a commented template.

---

## Project Structure

```text
my-project/
├─ prisma/
│  └─ schema.prisma             # Data models (SQLite sandbox)
├─ docs/
│  ├─ supabase-schema.sql       # Production Supabase schema + RLS policies
│  └─ screenshots/              # Screenshots & demo GIF used in this README
├─ public/
│  ├─ manifest.webmanifest      # PWA manifest
│  ├─ sw.js                     # Service worker (network-first shell, image cache)
│  └─ icons/                    # App icons (192/512, maskable, apple-touch)
├─ mini-services/
│  └─ mock-jellyfin/            # Dev-only mock Jellyfin server (port 3030):
│                               #   /System/Info, /Items, /Videos stream + Range
├─ scripts/                     # Video ingestion CLIs (seed/convert/validate/
│                               #   upload/add-media; rights review required) +
│                               #   seed-universe.ts (Universe Map editorial data)
├─ src/
│  ├─ api/                      # Client-side API layer
│  │  ├─ endpoints.ts           # URL map for own API + TVMaze paths
│  │  ├─ httpClient.ts          # fetch wrapper: TTL cache, dedupe, AbortController
│  │  ├─ tvmaze.ts              # TVMaze facade + offline fallback
│  │  ├─ catalogue.ts           # Movies catalogue client
│  │  ├─ playback.ts            # Playback authorization + progress client
│  │  └─ jellyfin.ts            # Jellyfin status/config/match client
│  ├─ app/
│  │  ├─ layout.tsx             # Root layout, ThemeProvider, Toaster, SW registration
│  │  ├─ page.tsx               # The single route — renders StrymiqApp
│  │  ├─ globals.css            # Tailwind theme, palette tokens
│  │  └─ api/                   # Server route handlers (JSON only)
│  │     ├─ tvmaze/route.ts     # TVMaze proxy (cache, retry, allowlist)
│  │     ├─ auth/route.ts       # signup / signin / signout / password / forgot / reset
│  │     ├─ watchlist/route.ts  # watchlist CRUD
│  │     ├─ reviews/route.ts    # reviews, likes, comments
│  │     ├─ follows/route.ts    # follow / unfollow
│  │     ├─ lists/route.ts      # curated show lists
│  │     ├─ activity/route.ts   # activity feed
│  │     ├─ users/route.ts      # user directory / public profiles
│  │     ├─ profile/route.ts    # own profile + prefs
│  │     ├─ reports/route.ts    # moderation reports
│  │     ├─ tvmaze-account/     # TVMaze Premium link + sync (import/push)
│  │     ├─ feed/               # iCal feed token + /api/feed/ical
│  │     ├─ catalogue/movies/   # Rights-verified movie catalogue + details
│  │     ├─ playback/           # Playback authorization + resume progress
│  │     └─ jellyfin/           # Streaming source config + episode match
│  ├─ components/
│  │  ├─ app/                   # StrymiqApp shell, service-worker registration
│  │  ├─ layout/                # Header (search, theme, bell), Footer
│  │  ├─ home/                  # Hero + rails
│  │  ├─ browse/                # Filters + grid
│  │  ├─ search/                # Search bar + results
│  │  ├─ details/               # Show details view
│  │  ├─ show/                  # Reusable show widgets (cards, rails, poster image,
│  │  │                         #   trailer modal, rating stars, where-to-watch, ...)
│  │  ├─ movies/                # Movie catalogue, cards, rails, details
│  │  ├─ player/                # VideoPlayer + controls, full-screen episode
│  │  │                         #   dialog, archive player, watch-movie view
│  │  ├─ watchlist/             # Tracking UI
│  │  ├─ auth/                  # Sign in / sign up / reset
│  │  ├─ profile/               # Own profile + settings
│  │  ├─ settings/              # TvmazeSyncCard, CalendarFeedCard, JellyfinCard
│  │  ├─ social/                # Reviews, lists, activity feed
│  │  ├─ universe/              # Universe Map: explorer landing, React Flow graph,
│  │  │                         #   custom nodes, sidebar, tree view, roadmap, legend
│  │  ├─ notifications/         # Notification center
│  │  ├─ feedback/              # Skeletons, error/empty/offline states
│  │  └─ ui/                    # shadcn/ui primitives (do not edit)
│  ├─ context/                  # AuthContext, PrefsContext, WatchlistContext
│  ├─ hooks/                    # useHashRoute, useFetch, useCatalogue, useDebounce,
│  │                            #   useInfiniteScroll, useLocalStorage, ...
│  ├─ lib/                      # tvmaze-server, auth-server, recommendations,
│  │                            #   moderation, mock-data, rate-limit, constants,
│  │                            #   types, db, user-dto, utils, jellyfin,
│  │                            #   playback-auth, video-rights, r2 + universe/
│  │                            #   (graph-builder, roadmap, tvmaze-enrich, types)
│  └─ utils/                    # storage validation, HTML sanitizer, formatters,
│                               #   notification helpers
```

---

## How It Stays Legal

Strymiq plays only two kinds of video, both by design:

1. **Public-domain movies, verified per item.** The built-in movie catalogue contains only
   titles with a human-reviewed `MediaRights` record (`PUBLIC_DOMAIN_VERIFIED`, `LICENSED`, or
   `AUTHORIZED`) including source and evidence URLs; `PENDING_REVIEW`, `REJECTED`, and `EXPIRED`
   items are never playable and never listed. Ingestion happens through CLI scripts — rights
   status is never trusted from the browser. Playback is either direct HLS of the operator's own
   copies (R2) or the Internet Archive's official embed player.
2. **The operator's own Jellyfin library.** Episode playback connects to a Jellyfin server the
   operator configures with their own URL and API key. Strymiq only mirrors its index and links
   its direct stream URLs — the operator is responsible for owning the rights to the files on
   their server, exactly as if they opened Jellyfin directly. No third-party, scraped, or
   unofficial sources are ever integrated.
3. **Metadata only, from TVMaze.** Everything else stored and displayed — titles, summaries,
   cast, episode lists, schedules, artwork, ratings — comes from the TVMaze API under its
   attribution license. The only other embedded video is the official YouTube trailer via
   YouTube's own embed player.
4. **Legal "Where to Watch" only.** Availability is not scraped or embedded. The Where to Watch
   section links out to the show's official website, a JustWatch directory search, and the TVMaze
   show page.
5. **TVMaze's rules respected.** All calls go through a server-side proxy that caches for at most
   55 minutes (inside TVMaze's 60-minute guidance), backs off on `429` responses, identifies itself
   with a descriptive `User-Agent`, and rate-limits clients per IP.
6. **Attribution everywhere.** The footer and this README credit TVMaze and link to
   https://www.tvmaze.com/api.
7. **No torrent, magnet, download, or unofficial-streaming links** anywhere in the codebase or UI,
   and provider sites are never scraped.

---

## API Attribution

Strymiq's show data — including the offline fallback snapshot in `src/lib/mock-data.ts` — is
provided by [TVMaze](https://www.tvmaze.com/api) (CC BY-SA style attribution). Please review
TVMaze's licensing terms before reusing their data.

- **Attribution link:** <https://www.tvmaze.com/api>
- **Caching:** TVMaze asks that cached responses not outlive 60 minutes. Strymiq's proxy caches for
  **55 minutes** (`TVMAZE_CACHE_TTL_MS` in `src/lib/constants.ts`), with a bounded cache (400
  entries, oldest quarter evicted when full) and per-key request deduplication.
- **Rate limits:** the proxy retries `429` and `5xx` responses with exponential backoff
  (600/1400/2800 ms plus jitter, capped at 5 s) and honors upstream `Retry-After` headers.
  Browsers are additionally rate-limited to 240 requests/minute/client before the upstream is even
  contacted.
- **Identification:** upstream requests send
  `User-Agent: Strymiq/1.0 (legal TV discovery; https://www.tvmaze.com/api)`.

If you fork this project, keep the attribution intact and keep the cache TTL at or below 60 minutes.

---

## Deployment

### Vercel (with local-style auth or as a sandbox deploy)

1. Import the repository into Vercel.
2. Set the environment variable `DATABASE_URL` (points at your database — see the Supabase section
   for a hosted option, since a SQLite file is not persistent on Vercel).
3. Build command: `bun run build`.
4. Install command: `bun install`.

Note that the in-memory TVMaze cache and rate limiter are per-instance; on serverless platforms
each warm instance keeps its own cache (see [Known Limitations](#known-limitations)).

### Supabase (production database + auth)

The workspace ships local email/password auth (scrypt hashes + httpOnly cookie sessions persisted
in SQLite via Prisma). **This local auth is a sandbox drop-in for Supabase Auth in production** —
the API surface (signup, signin, signout, password reset, session resolution) is designed to stay
identical, with the data layer swapped behind it:

1. Create a Supabase project.
2. Run `docs/supabase-schema.sql` in the Supabase SQL editor. It creates the production tables
   (profiles, watchlist_items, reviews, review_likes, review_comments, follows, show_lists,
   show_list_items, reports), indexes, `updated_at` triggers, and **row-level security policies**
   mirroring `prisma/schema.prisma`. Password hashes, sessions, and reset tokens live in Supabase
   Auth (`auth.users`) instead of app tables.
3. Set the environment variables `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, and
   `SUPABASE_SERVICE_ROLE_KEY` (server-only).
4. Point `DATABASE_URL` at the Supabase Postgres connection string if you keep using Prisma
   server-side, or use the Supabase client with the RLS policies doing the row filtering.

RLS summary: every table has RLS enabled; users can fully manage their own rows
(`auth.uid() = user_id`); the public can read public profiles, non-hidden reviews/comments, and
public lists (and their items); likes/comments can be inserted by authenticated users; follow
relationships are visible to participants, with an `is_follower(target)` helper for feed queries;
reports are write-only for users and are processed by the service role (auto-hide at threshold 3,
matching `src/lib/moderation.ts`).

---

## QA Checklist

Manual QA pass before considering a change done (no test files exist per workspace rules):

1. **Home hero and rails** — hero renders with a backdrop, and every rail scrolls horizontally
   with focusable cards.
2. **Browse filters** — genre/language/status/rating filters apply instantly and the URL updates
   (`#/browse?genres=Drama`); reloading restores the same filtered view.
3. **Browse sorting** — all sort options (popularity, rating, premiere, title, updated) reorder the
   grid.
4. **Search debounce** — typing shows suggestions after ~400 ms (not on every keystroke); recent
   searches persist; navigating to a result opens the details view.
5. **Details tabs** — episodes, seasons, cast, and images tabs all load for a show (e.g.
   `#/show/82`); next-episode badge appears for running shows.
6. **Trailer modal** — the YouTube trailer embed opens and closes cleanly.
7. **Where to Watch** — links open the official site, JustWatch search, and TVMaze page in a new
   tab (external, `noopener`).
8. **Watchlist CRUD** — add from a card or details page, change status/rating/progress/note,
   remove; changes persist after refresh.
9. **Watchlist export/import** — export produces valid JSON; importing it back restores entries
   with a sensible added/updated/skipped report.
10. **Guest to account merge** — build a guest watchlist, sign up, and confirm the guest entries
    merged into the cloud watchlist (newest edit wins per show) and the sync state settles to idle.
11. **Reviews** — write a review with 1–5 stars, toggle spoiler (text is hidden behind a reveal
    control), like/unlike it from another account, and leave a comment.
12. **Follows and activity** — follow a user, see their reviews/activity in the feed, unfollow.
13. **Notification bell** — the bell shows unseen count for shows in the watchlist that air today;
   opening the center marks them seen.
14. **Offline fallback** — stop the TVMaze upstream (or block `api.tvmaze.com`); the app shows the
    offline state and the snapshot catalogue keeps Home/Browse/Details demoable.
15. **404 hash route** — `#/nonsense` and `#/show/notanumber` render the styled 404 view with links
    back Home and Browse.
16. **Theme toggle** — dark (default) and light modes switch instantly and persist on reload.
17. **Keyboard and focus** — tab through the header and filters; the skip-to-content link is
    visible on focus; modals trap focus and close with Escape.
18. **Mobile responsive** — at 375 px width the header collapses, rails scroll, details layout
    stacks, and no horizontal overflow occurs.
19. **Sticky footer** — on short pages the footer sits at the bottom of the viewport; on long pages
    it follows content.
20. **Jellyfin connect** — Settings → "Streaming library": a wrong key or URL is rejected with a
    friendly error and nothing is saved; a valid connection shows server name, version, masked key
    hint, and episode count; disconnect (with confirm) clears the saved source.
21. **Episode playback** — with a source connected, a play button on an episode row opens the
    full-screen player and the video plays (check `video.readyState === 4`); an episode not in the
    library shows "Coming soon — not in your library"; with no source, the dialog points to
    Settings; the ended toast offers "Mark watched" which updates the tracker row badge.
22. **Movie playback** — `#/movies` → a rights-verified movie plays with resume ("Start over"
    available) and progress persists for signed-in viewers.
23. **Universe Explorer** — `#/universe` lists seeded universes with counts; a broken slug
    (`#/universe/nonsense`) renders the styled 404.
24. **Universe graph** — `#/universe/mcu` renders the interactive map: nodes are draggable,
    the canvas pans/zooms, the legend and minimap render, and clicking a title opens the
    sidebar with its typed connections.
25. **Universe spoilers + confidence** — spoiler-gated explanations stay hidden until
    revealed; unverified connections render dashed/dimmed and carry an "Unverified" chip.
26. **Universe characters** — clicking a character node reveals amber appearance edges and
    the "appears in" list in the sidebar.
27. **Universe tree + roadmap** — Tree view groups titles by storyline branch; the Watch
    Roadmap shows Essential/Recommended/Optional groups with reasons, watched toggles persist
    (localStorage) and the progress bar updates; switching focus (e.g. to *X-Men (2000)*)
    auto-derives a roadmap labelled as derived from connections.
28. **Universe URL state** — focus + view mode round-trip through the URL
    (`?focus=x-men&view=roadmap`); reload restores the same map.

---

## Known Limitations

- **No automated tests.** Per workspace rules, no test files are written; QA is `bun run lint`,
  `bunx tsc --noEmit`, and the manual checklist above.
- **Trailer embeds are YouTube search embeds.** Trailers are located via a YouTube search embed
  rather than a pinned per-show video ID, so the exact video shown can vary from the intended
  trailer.
- **No provider API for streaming availability.** "Where to Watch" links to a JustWatch directory
  search plus official sources; there is no licensed availability feed, so Strymiq does not show
  per-service play buttons.
- **Jellyfin match is title + season + episode.** Episodes are matched by normalized series name
  and exact season/episode numbers — shows with mismatched naming in Jellyfin won't match (and
  fall back to the "not in your library" state). The episode index is mirrored server-side with a
  5-minute TTL, so brand-new uploads can take a few minutes to appear.
- **Jellyfin stream URLs embed the operator's API key.** Direct `static=true` playback is how
  Jellyfin works (per its API), so the returned stream URL contains the key — it is never placed
  in the client bundle and responses are `no-store`, but anyone with the URL can play until the
  key is rotated. The configuration is global to the deployment (any signed-in account can
  manage it), matching the single-operator self-hosted model.
- **No transcode negotiation.** Playback requests `static=true` remux only — files that a browser
  can't decode natively (e.g. HEVC on many machines) won't play; upload H.264/AAC MP4s as
  recommended.
- **No per-user Jellyfin sources.** One streaming source per deployment; per-user libraries
  would require authenticated matching.
- **Single-instance in-memory caches.** The TVMaze response cache, in-flight dedupe, and rate
  limiter are in-process memory — they do not survive restarts and are not shared across
  instances (relevant for serverless/multi-replica deploys). The Jellyfin episode index mirror
  shares this constraint.
- **No email delivery.** The password reset flow creates a dev reset token (surfaced in the
  sandbox) instead of sending an email; production needs an email provider.
- **No browser push.** Notifications are in-app only; Web Push would require VAPID keys and a push
  service.
- **Client-side catalogue pool.** Discovery, browse filtering, and recommendations operate on a
  client-side pool of roughly 750 shows (3 TVMaze pages x 250), growable via "Load More" up to 60
  pages; the offline snapshot is a much smaller subset.
- **Single-region schedule.** The schedule view uses one default country/region; there is no
  per-user region picker yet.

---

## Future Improvements

- Pin exact trailer video IDs (via an editorial field or a licensed metadata source) instead of
  YouTube search embeds.
- Integrate a licensed availability API (or affiliate JustWatch API) for richer "Where to Watch"
  data.
- Move the TVMaze cache and rate limiter to a shared store (Redis or Upstash) for multi-instance
  deployments.
- Add transactional email (password resets, weekly schedule digests) and Web Push notifications
  with VAPID keys.
- Multi-region schedule preferences and localized dates.
- Server-side catalogue pagination/filtering so browse is not bound by the client pool size.
- Full Supabase Auth migration (replacing the sandbox auth module 1:1) with the RLS schema in
  `docs/supabase-schema.sql`.
- Automated test coverage (unit tests for the recommendation engine, storage validators, and
  sanitizer; E2E flows) once the workspace rules allow test files.
- Accessibility deep-dive: screen-reader pass over the trailer modal, spoiler reveals, and rating
  stars.

---

<div align="center">

**Made with Next.js 16, TypeScript, Tailwind CSS 4 &amp; shadcn/ui**

Show data &amp; images by [TVMaze](https://www.tvmaze.com/api) · Trailers via YouTube embeds ·
Movies from the public domain

⭐ Star this repo if you like it!

</div>
