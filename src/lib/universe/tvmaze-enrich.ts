/**
 * Lazy TVMaze enrichment for universe series.
 *
 * Series rows are seeded without posters (the seed stays offline-safe).
 * When the universe graph is served, each SERIES that has a tvSearchQuery
 * but no poster yet is looked up once via the cached, allow-listed TVMaze
 * proxy and the result (poster + show id) is persisted back to the row.
 *
 * Failures are silent: the UI falls back to accent-gradient initials tiles,
 * so the map works fully offline too.
 */

import { db } from "@/lib/db";
import { tvmazeFetch } from "@/lib/tvmaze-server";

interface TvmazeSearchHit {
  show?: {
    id?: number;
    name?: string;
    premiered?: string | null;
    image?: { medium?: string; original?: string } | null;
  };
}

const MAX_ENRICH_PER_REQUEST = 8;

export async function enrichUniversePosters(universeId: string): Promise<void> {
  const candidates = await db.universeMedia.findMany({
    where: {
      universeId,
      kind: "SERIES",
      posterUrl: "",
      tvSearchQuery: { not: "" },
    },
    take: MAX_ENRICH_PER_REQUEST,
    orderBy: { createdAt: "asc" },
  });
  if (candidates.length === 0) return;

  await Promise.allSettled(
    candidates.map(async (row) => {
      const params = new URLSearchParams({ q: row.tvSearchQuery });
      const { body } = await tvmazeFetch({ path: "search/shows", params });
      const hits = JSON.parse(body) as TvmazeSearchHit[];
      const hit = hits.find((h) => h.show?.image?.medium || h.show?.image?.original);
      if (!hit?.show) return;

      const poster = hit.show.image?.original ?? hit.show.image?.medium ?? "";
      if (!poster) return;

      await db.universeMedia.update({
        where: { id: row.id },
        data: {
          posterUrl: poster,
          tvmazeShowId: hit.show.id ?? null,
        },
      });
    }),
  );
}
