"use client";

/**
 * Browser-side helpers for the Jellyfin streaming integration.
 * The API key lives server-side; these calls only ever exchange status
 * snapshots and (for match) the resulting direct stream URL.
 */

import { apiDelete, apiGet, apiPost } from "@/api/httpClient";
import { ENDPOINTS } from "@/api/endpoints";

export interface JellyfinStatus {
  configured: boolean;
  source?: "database" | "environment";
  baseUrl?: string;
  keyHint?: string;
  savedAt?: string | null;
  connected?: boolean;
  serverName?: string;
  version?: string;
  episodeCount?: number;
  error?: string;
}

export type JellyfinMatchReason = "not-configured" | "not-found" | "unreachable" | "rate-limited";

export interface JellyfinMatchResult {
  found: boolean;
  reason?: JellyfinMatchReason;
  message?: string;
  streamUrl?: string;
  itemId?: string;
  itemTitle?: string;
  seriesName?: string;
}

export interface JellyfinMatchQuery {
  show: string;
  season: number;
  episode: number;
}

/** Live status snapshot (includes a server probe — never cached). */
export async function getJellyfinStatus(signal?: AbortSignal): Promise<JellyfinStatus> {
  return apiGet<JellyfinStatus>(ENDPOINTS.jellyfin, { ttlMs: 0, signal });
}

/** Validate + test + persist a connection. Throws ApiError on failure. */
export async function connectJellyfin(baseUrl: string, apiKey: string): Promise<JellyfinStatus> {
  return apiPost<JellyfinStatus>(ENDPOINTS.jellyfin, { baseUrl, apiKey });
}

/** Remove the stored connection (server env config survives). */
export async function disconnectJellyfin(): Promise<JellyfinStatus> {
  return apiDelete<JellyfinStatus>(ENDPOINTS.jellyfin);
}

/** Resolve a TVMaze episode to a playable Jellyfin stream URL. */
export async function matchJellyfinEpisode(
  query: JellyfinMatchQuery,
  signal?: AbortSignal,
): Promise<JellyfinMatchResult> {
  const params = new URLSearchParams({
    show: query.show,
    season: String(query.season),
    episode: String(query.episode),
  });
  return apiGet<JellyfinMatchResult>(`${ENDPOINTS.jellyfinMatch}?${params.toString()}`, {
    ttlMs: 0,
    signal,
  });
}
