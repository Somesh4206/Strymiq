"use client";

/**
 * Client-side fetchers for the Universe Map API.
 */

import { apiGet } from "@/api/httpClient";
import { ENDPOINTS } from "@/api/endpoints";
import type { UniverseGraphDTO, UniverseSummary } from "@/lib/universe/types";

export const universeEndpoints = {
  list: ENDPOINTS.universe,
  graph: (slug: string, focus?: string) =>
    `${ENDPOINTS.universe}/${encodeURIComponent(slug)}${focus ? `?focus=${encodeURIComponent(focus)}` : ""}`,
};

export async function fetchUniverses(signal?: AbortSignal): Promise<{
  data: UniverseSummary[];
  offline: boolean;
}> {
  const res = await apiGet<{ universes: UniverseSummary[] }>(universeEndpoints.list, {
    signal,
    ttlMs: 120_000,
  });
  return { data: res.universes, offline: false };
}

export async function fetchUniverseGraph(
  slug: string,
  focus: string | undefined,
  signal?: AbortSignal,
): Promise<{ data: UniverseGraphDTO; offline: boolean }> {
  const res = await apiGet<UniverseGraphDTO>(universeEndpoints.graph(slug, focus), {
    signal,
    ttlMs: 300_000,
  });
  return { data: res, offline: false };
}
