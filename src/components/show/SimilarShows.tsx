"use client";

import { memo, useMemo } from "react";
import { ShowCard } from "@/components/show/ShowCard";
import { statusToBucket } from "@/lib/constants";
import type { TvmazeShow } from "@/lib/types";
import { yearOf } from "@/utils/format";

/**
 * Similar-show recommendations computed client-side from the catalogue
 * pool: shared genres, network, language, and rating proximity.
 */
export const SimilarShows = memo(function SimilarShows({
  show,
  pool,
  limit = 12,
}: {
  show: TvmazeShow;
  pool: TvmazeShow[];
  limit?: number;
}) {
  const similar = useMemo(() => {
    const genres = new Set(show.genres ?? []);
    const network = show.network?.name ?? show.webChannel?.name ?? null;
    const year = yearOf(show.premiered);
    const rating = show.rating?.average ?? 0;

    return pool
      .filter((candidate) => candidate.id !== show.id)
      .map((candidate) => {
        let score = 0;
        const sharedGenres = (candidate.genres ?? []).filter((g) => genres.has(g));
        score += sharedGenres.length * 3;
        if (network && (candidate.network?.name === network || candidate.webChannel?.name === network)) {
          score += 2;
        }
        if (candidate.language && candidate.language === show.language) score += 1.5;
        if (rating && candidate.rating?.average) {
          score += Math.max(0, 2 - Math.abs(rating - candidate.rating.average) / 2);
        }
        if (year && candidate.premiered) {
          const cYear = yearOf(candidate.premiered);
          if (cYear && Math.abs(cYear - year) <= 5) score += 0.5;
        }
        if (statusToBucket(candidate.status) === statusToBucket(show.status)) score += 0.3;
        return { show: candidate, score, sharedGenres };
      })
      .filter((r) => r.score >= 3)
      .sort((a, b) => b.score - a.score)
      .slice(0, limit);
  }, [show, pool, limit]);

  if (!similar.length) {
    return (
      <p className="rounded-2xl border border-dashed border-border bg-card/40 p-6 text-sm text-muted-foreground">
        No strong matches found in the loaded catalogue yet. Load more shows in
        Browse to expand the comparison pool.
      </p>
    );
  }

  return (
    <div
      role="list"
      aria-label="Similar shows"
      className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-6"
    >
      {similar.map((rec) => (
        <div role="listitem" key={rec.show.id}>
          <ShowCard
            show={rec.show}
            reason={
              rec.sharedGenres.length
                ? `Also ${rec.sharedGenres.slice(0, 2).join(" · ")}`
                : "Similar vibe"
            }
          />
        </div>
      ))}
    </div>
  );
});
