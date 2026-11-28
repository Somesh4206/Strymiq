/**
 * Normalized TVMaze types. Every field TVMaze may omit is optional/null-safe —
 * the UI must render gracefully with any combination of missing data.
 */

export interface TvmazeImage {
  medium?: string | null;
  original?: string | null;
}

export interface TvmazeRating {
  average: number | null;
}

export interface TvmazeCountry {
  name: string | null;
  code: string | null;
  timezone: string | null;
}

export interface TvmazeNetwork {
  id?: number;
  name?: string | null;
  country?: TvmazeCountry | null;
  officialSite?: string | null;
}

export interface TvmazeShow {
  id: number;
  url: string;
  name: string;
  type: string;
  language: string | null;
  genres: string[];
  status: string;
  runtime: number | null;
  averageRuntime: number | null;
  premiered: string | null;
  ended: string | null;
  officialSite: string | null;
  schedule?: { time: string; days: string[] };
  rating: TvmazeRating;
  weight: number;
  network: TvmazeNetwork | null;
  webChannel: TvmazeNetwork | null;
  image: TvmazeImage | null;
  summary: string | null;
  updated: number;
  _embedded?: {
    cast?: TvmazeCastMember[];
    episodes?: TvmazeEpisode[];
    images?: TvmazeGalleryImage[];
  };
}

export interface TvmazeCastMember {
  person: {
    id: number;
    name: string;
    url?: string;
    image: TvmazeImage | null;
  };
  character: {
    id?: number;
    name: string | null;
    image: TvmazeImage | null;
  };
  self?: boolean;
}

export interface TvmazeEpisode {
  id: number;
  url: string;
  name: string;
  season: number;
  number: number | null;
  type: string;
  airdate: string | null;
  airtime: string | null;
  airstamp: string | null;
  runtime: number | null;
  rating: TvmazeRating;
  image: TvmazeImage | null;
  summary: string | null;
}

export interface TvmazeGalleryImage {
  id: number;
  type: string; // poster | banner | background | typography | icon
  resolutions: {
    medium: { url: string };
    original: { url: string };
  };
}

export interface TvmazeSearchResult {
  score: number;
  show: TvmazeShow;
}

export interface TvmazeScheduleItem extends TvmazeEpisode {
  show: TvmazeShow;
}

/* ---------------- App-side types ---------------- */

export type WatchStatus = "want" | "watching" | "completed" | "paused" | "dropped";

export interface WatchlistEntry {
  showId: number;
  addedAt: string;
  updatedAt: string;
  status: WatchStatus;
  rating: number | null; // 1-5 personal stars
  currentSeason: number;
  currentEpisode: number;
  totalEpisodes: number;
  show: {
    id: number;
    name: string;
    image: TvmazeImage | null;
    rating: number | null;
    genres: string[];
    status: string;
    premiered: string | null;
    language: string | null;
    network?: string | null;
    runtime?: number | null;
  };
}

export interface NotificationPrefs {
  newEpisodes: boolean;
  premieres: boolean;
  email: boolean;
}

export interface UserPrefs {
  favoriteGenres: string[];
  excludedGenres: string[];
  preferredLanguage: string;
  minRating: number; // 0-10 TVMaze scale
  onlyCompleted: boolean;
  notifications: NotificationPrefs;
}

export interface AuthUser {
  id: string;
  email: string;
  username: string;
  bio: string;
  avatarUrl: string;
  isPublic: boolean;
  createdAt: string;
  prefs: UserPrefs;
}

export interface ReviewWithMeta {
  id: string;
  userId: string;
  username: string;
  avatarUrl: string;
  showId: number;
  showName?: string;
  rating: number;
  text: string;
  spoiler: boolean;
  hidden: boolean;
  createdAt: string;
  likeCount: number;
  likedByMe: boolean;
  commentCount: number;
  comments?: ReviewCommentDto[];
}

export interface ReviewCommentDto {
  id: string;
  userId: string;
  username: string;
  avatarUrl: string;
  text: string;
  createdAt: string;
}

export interface ShowListDto {
  id: string;
  userId: string;
  username: string;
  title: string;
  description: string;
  isPublic: boolean;
  createdAt: string;
  updatedAt: string;
  itemCount: number;
  showIds: number[];
}

export interface ActivityItem {
  id: string;
  kind: "review" | "list_item" | "list" | "follow";
  actorId: string;
  actorName: string;
  actorAvatar: string;
  createdAt: string;
  showId?: number;
  showName?: string;
  detail?: string;
  listId?: string;
  listTitle?: string;
}

export interface RecentlyViewedItem {
  id: number;
  name: string;
  image: TvmazeImage | null;
  at: number;
}

export interface Recommendation {
  show: TvmazeShow;
  reasons: string[];
  score: number;
}

/* ---------------- Playback foundation (Cloudflare Stream) ---------------- */

/** Provider playback details returned by the authorization endpoint. */
export interface PlaybackInfo {
  provider: string; // R2 | INTERNET_ARCHIVE
  /** HLS manifest URL (R2). Null for embed-based providers. */
  manifestUrl: string | null;
  /** Official embed URL (INTERNET_ARCHIVE). Null for HLS playback. */
  embedUrl: string | null;
  /** Canonical source page (e.g. archive.org details URL) when applicable. */
  sourceUrl: string | null;
  expiresAt: string | null; // token expiry (null when unsigned public URLs)
  signed: boolean;
}

/** Per-user resume state for one media item. */
export interface PlaybackProgressDto {
  mediaItemId: string;
  positionSeconds: number;
  durationSeconds: number;
  completed: boolean;
  updatedAt: string;
}

/** Response of GET /api/playback/[mediaId] (variant=main) or ?variant=trailer. */
export interface PlaybackAuthorization {
  mediaId: string;
  status: string; // READY
  /** Which asset was authorized: "main" feature or "trailer" preview. */
  variant: "main" | "trailer";
  media: {
    kind: string; // MOVIE | EPISODE
    title: string;
    posterUrl: string;
    releaseYear: number | null;
    seasonNumber: number | null;
    episodeNumber: number | null;
    tvmazeShowId: number | null;
  };
  playback: PlaybackInfo;
  progress: PlaybackProgressDto | null;
}

/** Response of GET /api/trailer/resolve?q=… — embeddable, in-dialog trailer. */
export interface TrailerResolveDto {
  provider: "youtube";
  videoId: string;
  title: string;
}

/* ---------------- Movie catalogue ---------------- */

/** Asset-derived availability info attached to catalogue entries. */
export type AssetStatusDto = "READY" | "PROCESSING" | "ERROR" | "NONE";

/** One entry of GET /api/catalogue/movies (rights-VERIFIED only, ever). */
export interface MovieSummaryDto {
  id: string;
  title: string;
  posterUrl: string;
  releaseYear: number | null;
  /** e.g. "Public domain (US)" or "CC BY 3.0 — Blender Foundation". */
  licenseLabel: string;
  /** Best-known runtime from the primary asset (0 when unknown). */
  durationSeconds: number;
  /** A READY primary asset exists — the Play button works. */
  playable: boolean;
  /** A READY trailer asset exists — the in-platform Play Trailer button works. */
  trailerAvailable: boolean;
  /** Raw primary-asset state for "coming soon" / error chips. */
  assetStatus: AssetStatusDto;
}

/** Full details for one movie (GET /api/catalogue/movies/[id]). */
export interface MovieDetailsDto extends MovieSummaryDto {
  description: string;
  /** Public record backing the rights review (shown as "Rights record"). */
  rightsEvidenceUrl: string;
}
