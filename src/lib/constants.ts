/** App-wide constants: storage keys, catalogue facets, watch statuses. */

export const APP_NAME = "Strymiq" as const;

export const STORAGE_KEYS = {
  watchlist: "strymiq.watchlist.v1",
  recentSearches: "strymiq.recentSearches.v1",
  recentlyViewed: "strymiq.recentlyViewed.v1",
  prefs: "strymiq.prefs.v1",
  seenNotifications: "strymiq.notifications.seen.v1",
} as const;

/** Debounce window for live search (ms) — spec: 350–500ms. */
export const SEARCH_DEBOUNCE_MS = 400;

/** Genre catalogue (TVMaze genre taxonomy — no /genres endpoint exists). */
export const GENRES = [
  "Action",
  "Adventure",
  "Anime",
  "Children",
  "Comedy",
  "Crime",
  "DIY",
  "Drama",
  "Espionage",
  "Family",
  "Fantasy",
  "History",
  "Horror",
  "Legal",
  "Medical",
  "Music",
  "Mystery",
  "Romance",
  "Science-Fiction",
  "Sports",
  "Supernatural",
  "Thriller",
  "War",
  "Western",
] as const;

export const LANGUAGES = [
  "English",
  "Japanese",
  "Korean",
  "Spanish",
  "French",
  "German",
  "Italian",
  "Mandarin",
  "Cantonese",
  "Hindi",
  "Portuguese",
  "Russian",
  "Swedish",
  "Danish",
  "Norwegian",
  "Dutch",
  "Turkish",
  "Polish",
  "Greek",
  "Finnish",
] as const;

/** Status buckets used by filters (TVMaze statuses collapse into these). */
export const STATUS_BUCKETS = [
  { value: "running", label: "Running" },
  { value: "ended", label: "Ended" },
  { value: "tbd", label: "To Be Determined" },
] as const;

export type StatusBucket = (typeof STATUS_BUCKETS)[number]["value"];

export function statusToBucket(status: string): StatusBucket {
  const s = (status || "").toLowerCase();
  if (s === "running" || s === "in development" || s === "to be determined") {
    if (s === "running") return "running";
    if (s === "to be determined") return "tbd";
    return "running";
  }
  if (s === "ended" || s === "canceled") return "ended";
  return "tbd";
}

export const WATCH_STATUSES = [
  {
    value: "want",
    label: "Want to Watch",
    color: "text-violet-300 bg-violet-500/10 border-violet-500/30",
    dot: "bg-violet-400",
  },
  {
    value: "watching",
    label: "Watching",
    color: "text-emerald-300 bg-emerald-500/10 border-emerald-500/30",
    dot: "bg-emerald-400",
  },
  {
    value: "completed",
    label: "Completed",
    color: "text-sky-300 bg-sky-500/10 border-sky-500/30",
    dot: "bg-sky-400",
  },
  {
    value: "paused",
    label: "Paused",
    color: "text-amber-300 bg-amber-500/10 border-amber-500/30",
    dot: "bg-amber-400",
  },
  {
    value: "dropped",
    label: "Dropped",
    color: "text-rose-300 bg-rose-500/10 border-rose-500/30",
    dot: "bg-rose-400",
  },
] as const;

export type WatchStatusValue = (typeof WATCH_STATUSES)[number]["value"];

export const WATCH_STATUS_MAP: Record<string, (typeof WATCH_STATUSES)[number]> =
  Object.fromEntries(WATCH_STATUSES.map((s) => [s.value, s]));

export const SORT_OPTIONS = [
  { value: "popularity", label: "Popularity" },
  { value: "rating", label: "Rating (high → low)" },
  { value: "premiere-desc", label: "Newest premieres" },
  { value: "premiere-asc", label: "Oldest premieres" },
  { value: "title", label: "Title (A → Z)" },
  { value: "updated", label: "Recently updated" },
] as const;

export const TVMAZE_HOME = "https://www.tvmaze.com" as const;
export const TVMAZE_API_HOME = "https://www.tvmaze.com/api" as const;

/** TVMaze asks that cached responses not outlive 60 minutes. */
export const TVMAZE_CACHE_TTL_MS = 55 * 60 * 1000;
