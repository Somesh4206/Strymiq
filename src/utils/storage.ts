/**
 * Versioned, validated localStorage persistence.
 * Corrupted or schema-mismatched data is discarded safely (never crashes).
 */

import { WATCH_STATUS_MAP } from "@/lib/constants";
import type { WatchStatus, WatchlistEntry, UserPrefs } from "@/lib/types";

export function readStored<T>(key: string, validate: (v: unknown) => T | null): T | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    return validate(parsed);
  } catch {
    // Corrupted JSON — clear it so the app recovers on next write.
    try {
      window.localStorage.removeItem(key);
    } catch {
      /* ignore */
    }
    return null;
  }
}

export function writeStored(key: string, value: unknown): boolean {
  if (typeof window === "undefined") return false;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false; // quota exceeded / private mode
  }
}

export function removeStored(key: string): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(key);
  } catch {
    /* ignore */
  }
}

/* ---------------- Validators ---------------- */

export function isRecord(v: unknown): v is Record<string, unknown> {
  return typeof v === "object" && v !== null && !Array.isArray(v);
}

export function validateShowSummary(v: unknown): WatchlistEntry["show"] | null {
  if (!isRecord(v)) return null;
  const id = typeof v.id === "number" ? v.id : null;
  const name = typeof v.name === "string" ? v.name : null;
  if (id === null || name === null) return null;
  return {
    id,
    name,
    image: isRecord(v.image)
      ? {
          medium: typeof v.image.medium === "string" ? v.image.medium : null,
          original: typeof v.image.original === "string" ? v.image.original : null,
        }
      : null,
    rating: typeof v.rating === "number" ? v.rating : null,
    genres: Array.isArray(v.genres) ? v.genres.filter((g) => typeof g === "string") : [],
    status: typeof v.status === "string" ? v.status : "",
    premiered: typeof v.premiered === "string" ? v.premiered : null,
    language: typeof v.language === "string" ? v.language : null,
    network: typeof v.network === "string" ? v.network : null,
    runtime: typeof v.runtime === "number" ? v.runtime : null,
  };
}

export function validateWatchlistEntry(v: unknown): WatchlistEntry | null {
  if (!isRecord(v)) return null;
  const show = validateShowSummary(v.show);
  const showId = typeof v.showId === "number" ? v.showId : show?.id;
  if (!show || showId === undefined || showId === null) return null;
  const status =
    typeof v.status === "string" && v.status in WATCH_STATUS_MAP
      ? (v.status as WatchStatus)
      : "want";
  const rating =
    typeof v.rating === "number" && v.rating >= 1 && v.rating <= 5 ? Math.round(v.rating) : null;
  return {
    showId,
    addedAt: typeof v.addedAt === "string" ? v.addedAt : new Date().toISOString(),
    updatedAt: typeof v.updatedAt === "string" ? v.updatedAt : new Date().toISOString(),
    status,
    rating,
    currentSeason: typeof v.currentSeason === "number" ? Math.max(0, v.currentSeason) : 1,
    currentEpisode: typeof v.currentEpisode === "number" ? Math.max(0, v.currentEpisode) : 0,
    totalEpisodes: typeof v.totalEpisodes === "number" ? Math.max(0, v.totalEpisodes) : 0,
    show,
  };
}

export function validateWatchlistArray(v: unknown): WatchlistEntry[] | null {
  if (!Array.isArray(v)) return null;
  return v.map(validateWatchlistEntry).filter((e): e is WatchlistEntry => e !== null);
}

export function validatePrefs(v: unknown): UserPrefs | null {
  if (!isRecord(v)) return null;
  const strArr = (x: unknown): string[] =>
    Array.isArray(x) ? x.filter((g) => typeof g === "string") : [];
  const notif = isRecord(v.notifications) ? v.notifications : {};
  return {
    favoriteGenres: strArr(v.favoriteGenres),
    excludedGenres: strArr(v.excludedGenres),
    preferredLanguage: typeof v.preferredLanguage === "string" ? v.preferredLanguage : "",
    minRating:
      typeof v.minRating === "number" ? Math.min(10, Math.max(0, v.minRating)) : 0,
    onlyCompleted: v.onlyCompleted === true,
    notifications: {
      newEpisodes: notif.newEpisodes !== false,
      premieres: notif.premieres !== false,
      email: notif.email === true,
    },
  };
}
