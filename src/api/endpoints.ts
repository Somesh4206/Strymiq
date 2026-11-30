/** Endpoint map for Strymiq's own backend + the TVMaze proxy. */

export const ENDPOINTS = {
  tvmaze: "/api/tvmaze",
  auth: "/api/auth",
  profile: "/api/profile",
  watchlist: "/api/watchlist",
  users: "/api/users",
  follows: "/api/follows",
  reviews: "/api/reviews",
  lists: "/api/lists",
  activity: "/api/activity",
  reports: "/api/reports",
  /** TVMaze Premium account link (connect / status / disconnect). */
  tvmazeAccount: "/api/tvmaze-account",
  /** Run a TVMaze account sync { direction: "import" | "push" }. */
  tvmazeSync: "/api/tvmaze-account/sync",
  /** Personal iCal feed token (GET mint / POST rotate). */
  feed: "/api/feed",
  /** Jellyfin streaming-source status/config (GET / POST / DELETE). */
  jellyfin: "/api/jellyfin",
  /** Match a TVMaze show + season + episode to a Jellyfin stream. */
  jellyfinMatch: "/api/jellyfin/match",
  /** Playback authorization for a media item (never cached — signed tokens). */
  playback: (mediaId: string, variant?: "main" | "trailer") =>
    `/api/playback/${encodeURIComponent(mediaId)}${variant === "trailer" ? "?variant=trailer" : ""}`,
  /** Per-user resume positions (never cached — personal data). */
  playbackProgress: "/api/playback/progress",
  /** Rights-verified movie catalogue (public; short cache is fine). */
  movies: "/api/catalogue/movies",
  /** Details for one rights-verified movie. */
  movie: (id: string) => `/api/catalogue/movies/${encodeURIComponent(id)}`,
  /** Resolve an in-dialog trailer video for a show name (TV shows). */
  trailerResolve: "/api/trailer/resolve",
  /** Story-universe graphs (Universe Map feature). */
  universe: "/api/universe",
} as const;

/** TVMaze paths used by the app (must match the server allowlist). */
export const TVMAZE_ENDPOINTS = {
  shows: "shows",
  show: (id: number | string) => `shows/${id}`,
  showEpisodes: (id: number | string) => `shows/${id}/episodes`,
  showSeasons: (id: number | string) => `shows/${id}/seasons`,
  showCast: (id: number | string) => `shows/${id}/cast`,
  showImages: (id: number | string) => `shows/${id}/images`,
  searchShows: "search/shows",
  schedule: "schedule",
  scheduleWeb: "schedule/web",
} as const;
