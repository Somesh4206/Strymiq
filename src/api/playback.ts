"use client";

/**
 * Client-side playback API functions.
 *
 * Playback authorization and personal progress are always fetched with
 * ttlMs: 0 — signed manifest tokens and per-user resume positions must never
 * come from a cache (neither the in-memory TTL cache nor the service worker).
 */

import { apiGet, apiPatch } from "@/api/httpClient";
import { ENDPOINTS } from "@/api/endpoints";
import type {
  PlaybackAuthorization,
  PlaybackProgressDto,
  TrailerResolveDto,
} from "@/lib/types";

/** Authorize + fetch playback info (manifest URL, optional resume position). */
export function fetchPlaybackAuthorization(
  mediaId: string,
  signal?: AbortSignal,
  variant: "main" | "trailer" = "main",
): Promise<PlaybackAuthorization> {
  return apiGet<PlaybackAuthorization>(ENDPOINTS.playback(mediaId, variant), {
    ttlMs: 0,
    signal,
  });
}

/**
 * Resolve an embeddable trailer video for a show name. The returned id is
 * played inside the Strymiq trailer dialog — the user is never redirected.
 */
export function resolveShowTrailer(
  query: string,
  signal?: AbortSignal,
): Promise<TrailerResolveDto> {
  const url = `${ENDPOINTS.trailerResolve}?q=${encodeURIComponent(query)}`;
  return apiGet<TrailerResolveDto>(url, { ttlMs: 5 * 60 * 1000, signal });
}

/** Fetch the signed-in viewer's resume position for one media item. */
export async function fetchPlaybackProgress(
  mediaId: string,
  signal?: AbortSignal,
): Promise<PlaybackProgressDto | null> {
  const url = `${ENDPOINTS.playbackProgress}?mediaId=${encodeURIComponent(mediaId)}`;
  const res = await apiGet<{ progress: PlaybackProgressDto | null }>(url, {
    ttlMs: 0,
    signal,
  });
  return res.progress ?? null;
}

export interface SaveProgressInput {
  mediaId: string;
  positionSeconds: number;
  durationSeconds?: number;
  /** Pass false explicitly when the viewer chooses "Start over". */
  completed?: boolean;
}

/** Save the viewer's position (upsert; strictly per-account server-side). */
export function savePlaybackProgress(
  input: SaveProgressInput,
): Promise<{ ok: true; progress: PlaybackProgressDto }> {
  return apiPatch<{ ok: true; progress: PlaybackProgressDto }>(
    ENDPOINTS.playbackProgress,
    input,
  );
}
