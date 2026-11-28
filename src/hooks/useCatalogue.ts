"use client";

import { useCallback, useState } from "react";
import { fetchCataloguePage } from "@/api/tvmaze";
import { useFetch } from "@/hooks/useFetch";
import type { TvmazeShow } from "@/lib/types";

/**
 * Shared catalogue pool: fetches TVMaze show pages (250 shows each) with
 * client caching, and can grow on demand ("Load More" in Browse).
 * Home rails, browse filters, and the recommender all reuse this pool.
 */
export function useCatalogue(initialPages = 3) {
  const [pages, setPages] = useState(initialPages);
  const [offline, setOfflineFlag] = useState(false);

  const fetcher = useCallback(
    async (signal: AbortSignal) => {
      const results = await Promise.all(
        Array.from({ length: pages }, (_, p) => fetchCataloguePage(p, signal)),
      );
      const shows: TvmazeShow[] = [];
      const seen = new Set<number>();
      let anyOffline = false;
      for (const r of results) {
        if (r.offline) anyOffline = true;
        for (const show of r.data) {
          if (!seen.has(show.id)) {
            seen.add(show.id);
            shows.push(show);
          }
        }
      }
      setOfflineFlag(anyOffline);
      return { data: shows, offline: anyOffline };
    },
    [pages],
  );

  const state = useFetch<TvmazeShow[]>(fetcher, [pages]);

  const loadMore = useCallback(() => {
    setPages((p) => Math.min(p + 1, 60));
  }, []);

  return {
    ...state,
    pages,
    loadMore,
    canLoadMore: pages < 60 && !offline,
  };
}
