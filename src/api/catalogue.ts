"use client";

/**
 * Client-side movie-catalogue API.
 *
 * The catalogue is public, rights-verified content, so a short browser-side
 * TTL cache is appropriate (unlike playback authorization / progress, which
 * always bypass the cache).
 */

import { apiGet } from "@/api/httpClient";
import { ApiError } from "@/api/httpClient";
import { ENDPOINTS } from "@/api/endpoints";
import type { MovieDetailsDto, MovieSummaryDto } from "@/lib/types";

export interface CatalogueResult<T> {
  data: T;
  offline: boolean;
}

const CATALOGUE_TTL_MS = 5 * 60 * 1000;

/** List the rights-verified movie catalogue (optionally filtered by title). */
export async function fetchMovies(signal?: AbortSignal): Promise<CatalogueResult<MovieSummaryDto[]>> {
  try {
    const res = await apiGet<{ movies: MovieSummaryDto[] }>(ENDPOINTS.movies, {
      ttlMs: CATALOGUE_TTL_MS,
      signal,
    });
    return { data: res.movies ?? [], offline: false };
  } catch (err) {
    if (err instanceof ApiError && err.offline) return { data: [], offline: true };
    throw err;
  }
}

/** Full details for one movie. */
export async function fetchMovie(
  id: string,
  signal?: AbortSignal,
): Promise<MovieDetailsDto> {
  return apiGet<MovieDetailsDto>(ENDPOINTS.movie(id), { ttlMs: CATALOGUE_TTL_MS, signal });
}
