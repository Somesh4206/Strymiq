"use client";

/**
 * Client-side TVMaze facade.
 *
 * All calls go through the server proxy (/api/tvmaze) which caches and
 * rate-limit-handles the upstream. When the upstream is unreachable the
 * proxy responds 503 `offline: true` and this layer transparently falls
 * back to the bundled snapshot catalogue so every UI state stays demoable.
 */

import { ApiError, apiGet } from "@/api/httpClient";
import { ENDPOINTS, TVMAZE_ENDPOINTS } from "@/api/endpoints";
import { MOCK_DETAILS, MOCK_SCHEDULE, MOCK_SHOWS } from "@/lib/mock-data";
import type {
  TvmazeScheduleItem,
  TvmazeSearchResult,
  TvmazeShow,
} from "@/lib/types";

export type EmbedKind = "cast" | "episodes" | "images";

type QueryValue = string | number | EmbedKind[] | undefined;
type ProxyQuery = Record<string, QueryValue>;

export interface TvmazeResult<T> {
  data: T;
  offline: boolean;
}

function buildUrl(path: string, query: ProxyQuery = {}): string {
  const sp = new URLSearchParams({ path });
  for (const [key, value] of Object.entries(query)) {
    if (Array.isArray(value)) {
      // TVMaze requires the bracket form for repeated embeds.
      for (const e of value) sp.append("embed[]", e);
    } else if (value !== undefined && value !== "") {
      sp.set(key, String(value));
    }
  }
  return `${ENDPOINTS.tvmaze}?${sp.toString()}`;
}

async function tvmazeGet<T>(
  path: string,
  query: ProxyQuery = {},
  ttlMs = 10 * 60 * 1000,
  signal?: AbortSignal,
): Promise<TvmazeResult<T>> {
  try {
    const data = await apiGet<T>(buildUrl(path, query), { signal, ttlMs });
    return { data, offline: false };
  } catch (err) {
    if ((err as Error).name === "AbortError") throw err;
    const apiErr = err instanceof ApiError ? err : new ApiError("Request failed", 0);
    if (apiErr.status === 503 || apiErr.offline) {
      return { data: offlineFallback(path, query) as T, offline: true };
    }
    if (apiErr.status === 404) {
      throw new ApiError("TVMaze has no record for this show.", 404);
    }
    throw apiErr;
  }
}

function offlineFallback(path: string, query: ProxyQuery): unknown {
  // Catalogue pages
  if (path === "shows") {
    const page = Number(query.page ?? 0);
    if (page === 0) return MOCK_SHOWS;
    return [];
  }
  // Single show (optionally embedded)
  const showMatch = /^shows\/(\d+)$/.exec(path);
  if (showMatch) {
    const id = Number(showMatch[1]);
    const withEmbeds = Array.isArray(query.embed);
    const detail = MOCK_DETAILS.find((s) => s.id === id);
    const base = detail ?? MOCK_SHOWS.find((s) => s.id === id);
    if (!base) throw new ApiError("No offline record for this show.", 404);
    if (!withEmbeds || !detail) return base;
    return detail;
  }
  if (path === "search/shows" && typeof query.q === "string") {
    const q = query.q.toLowerCase();
    return MOCK_SHOWS.filter((s) => s.name.toLowerCase().includes(q))
      .slice(0, 10)
      .map((show) => ({ score: 1, show }));
  }
  if (path === "schedule" || path === "schedule/web") {
    return MOCK_SCHEDULE;
  }
  return [];
}

/* ---------------- Public API ---------------- */

export function fetchCataloguePage(page: number, signal?: AbortSignal) {
  return tvmazeGet<TvmazeShow[]>(TVMAZE_ENDPOINTS.shows, { page }, 30 * 60 * 1000, signal);
}

export function fetchShow(id: number | string, signal?: AbortSignal) {
  return tvmazeGet<TvmazeShow>(TVMAZE_ENDPOINTS.show(id), {}, 10 * 60 * 1000, signal);
}

export function fetchShowEmbedded(id: number | string, signal?: AbortSignal) {
  return tvmazeGet<TvmazeShow>(
    TVMAZE_ENDPOINTS.show(id),
    { embed: ["cast", "episodes", "images"] },
    10 * 60 * 1000,
    signal,
  );
}

export function searchShows(query: string, signal?: AbortSignal) {
  return tvmazeGet<TvmazeSearchResult[]>(
    TVMAZE_ENDPOINTS.searchShows,
    { q: query },
    0,
    signal,
  );
}

export function fetchSchedule(signal?: AbortSignal) {
  return tvmazeGet<TvmazeScheduleItem[]>(TVMAZE_ENDPOINTS.schedule, {}, 30 * 60 * 1000, signal);
}

export function fetchScheduleWeb(signal?: AbortSignal) {
  return tvmazeGet<TvmazeScheduleItem[]>(TVMAZE_ENDPOINTS.scheduleWeb, {}, 30 * 60 * 1000, signal);
}
