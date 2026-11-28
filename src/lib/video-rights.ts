/**
 * Rights-verification policy + provider contracts for playable media.
 *
 * Strymiq is a legal discovery/streaming platform. Playback is gated on an
 * explicit, human-reviewed rights record (MediaRights). PENDING_REVIEW and
 * REJECTED assets are never playable, and never even listed in catalogues.
 *
 * Two playback providers exist (hybrid delivery):
 *   - INTERNET_ARCHIVE: official embed player for individually verified
 *     public-domain/licensed items (identifier resolved server-side only).
 *   - R2: HLS packs (FFmpeg → segments) uploaded to Cloudflare R2 and served
 *     from a public delivery endpoint; in development, a site-relative
 *     public/hls path exercises the identical pipeline locally.
 *
 * Never scrape unauthorized streaming sites or embed third-party players
 * beyond the official Internet Archive embed.
 */

/* ---------------- Rights statuses ---------------- */

export const RIGHTS_STATUS = {
  PENDING_REVIEW: "PENDING_REVIEW",
  PUBLIC_DOMAIN_VERIFIED: "PUBLIC_DOMAIN_VERIFIED",
  LICENSED: "LICENSED",
  AUTHORIZED: "AUTHORIZED",
  REJECTED: "REJECTED",
  EXPIRED: "EXPIRED",
} as const;
export type RightsStatus = (typeof RIGHTS_STATUS)[keyof typeof RIGHTS_STATUS];

/** Only these statuses permit public playback. Ever. */
export const APPROVED_RIGHTS: readonly string[] = [
  RIGHTS_STATUS.PUBLIC_DOMAIN_VERIFIED,
  RIGHTS_STATUS.LICENSED,
  RIGHTS_STATUS.AUTHORIZED,
];

export function isApprovedRights(status: string): boolean {
  return APPROVED_RIGHTS.includes(status);
}

/* ---------------- Media kinds & asset states ---------------- */

export const MEDIA_KIND = {
  MOVIE: "MOVIE",
  EPISODE: "EPISODE",
} as const;
export type MediaKind = (typeof MEDIA_KIND)[keyof typeof MEDIA_KIND];

export const VIDEO_ASSET_STATUS = {
  PROCESSING: "PROCESSING",
  READY: "READY",
  ERROR: "ERROR",
} as const;
export type VideoAssetStatus = (typeof VIDEO_ASSET_STATUS)[keyof typeof VIDEO_ASSET_STATUS];

export const VIDEO_PROVIDER = {
  /** Cloudflare R2-hosted HLS pack (manifestKey → public delivery endpoint). */
  R2: "R2",
  /** Official Internet Archive embed player (externalIdentifier = item id). */
  INTERNET_ARCHIVE: "INTERNET_ARCHIVE",
} as const;
export type VideoProvider = (typeof VIDEO_PROVIDER)[keyof typeof VIDEO_PROVIDER];

/** Which slot an asset fills on its media item. */
export const ASSET_ROLE = {
  /** The feature itself — the default. */
  MAIN: "MAIN",
  /** A short in-platform preview cut (played through the same pipeline). */
  TRAILER: "TRAILER",
} as const;
export type AssetRole = (typeof ASSET_ROLE)[keyof typeof ASSET_ROLE];

/* ---------------- Playback policy ---------------- */

/** The rights-record subset used for decisions (decoupled from Prisma). */
export interface RightsSubject {
  status: string;
}

export interface AssetSubject {
  provider: string;
  status: string;
  isPrimary: boolean;
  /** MAIN (feature) or TRAILER (preview cut); defaults to MAIN when absent. */
  role?: string;
}

export interface PlayableDecision {
  ok: boolean;
  /** HTTP status the API should return when `ok` is false. */
  status: number;
  error: string;
}

/**
 * Only approved rights + a READY asset of the requested variant are playable.
 * The provider must be one of the two supported delivery channels.
 */
export function checkPlayable(
  rights: RightsSubject | null,
  assets: AssetSubject[],
  variant: "main" | "trailer" = "main",
): PlayableDecision {
  if (!rights || !isApprovedRights(rights.status)) {
    return {
      ok: false,
      status: 403,
      error: "This media has not been cleared for playback.",
    };
  }
  if (rights.status === RIGHTS_STATUS.EXPIRED) {
    return {
      ok: false,
      status: 403,
      error: "The license for this media has expired.",
    };
  }
  if (!assets.length) {
    return { ok: false, status: 404, error: "No video asset is linked to this media yet." };
  }
  const role = variant === "trailer" ? ASSET_ROLE.TRAILER : ASSET_ROLE.MAIN;
  const primary =
    variant === "trailer"
      ? assets.find((a) => a.role === role)
      : (assets.find((a) => a.isPrimary) ?? assets[0]!);
  if (!primary) {
    return {
      ok: false,
      status: 404,
      error: "No trailer has been published for this title yet.",
    };
  }
  if (primary.provider !== VIDEO_PROVIDER.R2 && primary.provider !== VIDEO_PROVIDER.INTERNET_ARCHIVE) {
    return { ok: false, status: 400, error: "This media uses an unsupported video provider." };
  }
  if (primary.status !== VIDEO_ASSET_STATUS.READY) {
    if (primary.status === VIDEO_ASSET_STATUS.PROCESSING) {
      return {
        ok: false,
        status: 409,
        error: "The video for this media is still processing. Try again shortly.",
      };
    }
    return {
      ok: false,
      status: 409,
      error: "The video for this media failed to process and cannot be played.",
    };
  }
  return { ok: true, status: 200, error: "" };
}

/** Publishable in catalogues only with approved rights. */
export function isPublishable(rights: RightsSubject | null): boolean {
  return rights !== null && isApprovedRights(rights.status);
}

/* ---------------- Provider allowlists & validation ---------------- */

/**
 * Internet Archive hosts permitted in embed/detail links. Identifiers are
 * always resolved server-side from our database — never from user input.
 */
export const IA_ALLOWED_HOSTS = new Set(["archive.org", "www.archive.org"]);

const IA_ID_PATTERN = /^[A-Za-z0-9][A-Za-z0-9_.-]{0,99}$/;

/** A syntactically valid Internet Archive item identifier. */
export function isValidIaIdentifier(id: string): boolean {
  return IA_ID_PATTERN.test(id);
}

/** Official embed URL for an allowlisted Internet Archive item. */
export function buildIaEmbedUrl(identifier: string): string {
  if (!isValidIaIdentifier(identifier)) {
    throw new Error("Invalid Internet Archive identifier.");
  }
  return `https://archive.org/embed/${encodeURIComponent(identifier)}`;
}

/** Official details URL (fallback link / source of record). */
export function buildIaDetailsUrl(identifier: string): string {
  if (!isValidIaIdentifier(identifier)) {
    throw new Error("Invalid Internet Archive identifier.");
  }
  return `https://archive.org/details/${encodeURIComponent(identifier)}`;
}

const R2_KEY_PATTERN = /^[A-Za-z0-9][A-Za-z0-9/_.-]{0,199}$/;

/** A syntactically valid R2 object key / HLS manifest key. */
export function isValidR2Key(key: string): boolean {
  return R2_KEY_PATTERN.test(key) && !key.includes("..");
}

/** A plain public https URL (no embedded credentials, no local hosts). */
export function isSafeHttpsUrl(raw: string): boolean {
  if (!raw || raw.length > 500) return false;
  let url: URL;
  try {
    url = new URL(raw);
  } catch {
    return false;
  }
  if (url.protocol !== "https:" && url.protocol !== "http:") return false;
  if (url.username || url.password) return false;
  const host = url.hostname.toLowerCase();
  if (!host.includes(".") || host === "localhost" || host.endsWith(".local")) return false;
  return true;
}
