/**
 * Rules-based recommendation engine (no black boxes, no external AI).
 *
 * Signals, weighted:
 *  - shared genres with seed shows (weight 3 per genre, capped)
 *  - same primary language          (1.5)
 *  - same network/web channel       (1.2)
 *  - rating proximity to user taste (up to 1.5)
 *  - still running (fresh content)  (0.5)
 *  - same decade as a seed          (0.5)
 *
 * Exclusions: watchlist entries, recently viewed, excluded genres,
 * shows below the minimum rating, wrong language preference,
 * unfinished shows when "only completed" is on.
 */

import { statusToBucket } from "@/lib/constants";
import type {
  RecentlyViewedItem,
  Recommendation,
  TvmazeShow,
  UserPrefs,
  WatchlistEntry,
} from "@/lib/types";

export interface Seed {
  showId: number;
  name: string;
  genres: string[];
  language: string | null;
  network: string | null;
  rating: number | null;
  status: string;
  premiered: string | null;
  weight: number; // how strongly this seed matters
}

export function seedsFromWatchlist(entries: WatchlistEntry[]): Seed[] {
  return entries
    .filter((e) => e.status === "watching" || e.status === "want" || e.status === "paused")
    .map((e) => ({
      showId: e.showId,
      name: e.show.name,
      genres: e.show.genres ?? [],
      language: e.show.language ?? null,
      network: e.show.network ?? null,
      rating: e.rating ? e.rating * 2 : e.show.rating ?? null, // 5-star → 10 scale
      status: e.show.status ?? "",
      premiered: e.show.premiered ?? null,
      weight: e.status === "watching" ? 2 : 1,
    }))
    .concat(
      // Highly rated completed shows are strong taste signals too.
      entries
        .filter((e) => e.status === "completed" && (e.rating ?? 0) >= 4)
        .map((e) => ({
          showId: e.showId,
          name: e.show.name,
          genres: e.show.genres ?? [],
          language: e.show.language ?? null,
          network: e.show.network ?? null,
          rating: (e.rating ?? 0) * 2,
          status: e.show.status ?? "",
          premiered: e.show.premiered ?? null,
          weight: 2,
        })),
    );
}

export function seedsFromPrefs(prefs: UserPrefs): Seed[] {
  return prefs.favoriteGenres.slice(0, 6).map((genre, i) => ({
    showId: -1 - i,
    name: genre,
    genres: [genre],
    language: prefs.preferredLanguage || null,
    network: null,
    rating: null,
    status: "",
    premiered: null,
    weight: 1.2,
  }));
}

interface RecommendInput {
  pool: TvmazeShow[];
  seeds: Seed[];
  watchlist: WatchlistEntry[];
  recentlyViewed: RecentlyViewedItem[];
  prefs: UserPrefs;
  limit?: number;
}

export function recommendShows({
  pool,
  seeds,
  watchlist,
  recentlyViewed,
  prefs,
  limit = 12,
}: RecommendInput): Recommendation[] {
  if (!seeds.length) return [];

  const excluded = new Set(watchlist.map((e) => e.showId));
  const recent = new Set(recentlyViewed.slice(0, 10).map((r) => r.id));
  const excludedGenres = new Set(prefs.excludedGenres);
  const genreDemand = new Map<string, number>();
  const networks = new Set<string>();
  const languages = new Set<string>();

  let ratingSum = 0;
  let ratingCount = 0;

  for (const seed of seeds) {
    for (const g of seed.genres) {
      genreDemand.set(g, (genreDemand.get(g) ?? 0) + seed.weight);
    }
    if (seed.network) networks.add(seed.network);
    if (seed.language) languages.add(seed.language);
    if (typeof seed.rating === "number" && seed.rating > 0) {
      ratingSum += seed.rating;
      ratingCount += 1;
    }
  }
  const targetRating = ratingCount ? ratingSum / ratingCount : null;

  const results: Recommendation[] = [];

  for (const show of pool) {
    if (excluded.has(show.id)) continue;
    if (recent.has(show.id)) continue;

    const genres = show.genres ?? [];
    if (genres.some((g) => excludedGenres.has(g))) continue;

    const rating = show.rating?.average ?? 0;
    if (prefs.minRating > 0 && rating && rating < prefs.minRating) continue;
    if (prefs.preferredLanguage && show.language && show.language !== prefs.preferredLanguage) {
      continue;
    }
    if (prefs.onlyCompleted && statusToBucket(show.status) !== "ended") continue;

    let score = 0;
    const reasons: string[] = [];

    for (const g of genres) {
      const demand = genreDemand.get(g);
      if (demand) {
        score += Math.min(demand, 6);
        reasons.push(g);
      }
    }

    const showNetwork = show.network?.name ?? show.webChannel?.name ?? null;
    if (showNetwork && networks.has(showNetwork)) {
      score += 1.2;
      reasons.push(showNetwork);
    }

    if (show.language && languages.has(show.language)) score += 1.5;

    if (targetRating !== null && rating > 0) {
      score += Math.max(0, 1.5 - Math.abs(rating - targetRating) / 3);
    }

    if (statusToBucket(show.status) === "running") score += 0.5;

    if (score <= 0.5) continue;

    // Bonus for visibility/popularity so the rail surfaces quality picks.
    score += Math.min(show.weight ?? 0, 40) / 40;

    results.push({ show, reasons: dedupe(reasons).slice(0, 3), score });
  }

  results.sort((a, b) => b.score - a.score || (b.show.rating?.average ?? 0) - (a.show.rating?.average ?? 0));
  return results.slice(0, limit);
}

/** Human explanation chips for a recommendation. */
export function explainRecommendation(rec: Recommendation, seedNames: string[]): string[] {
  const reasons: string[] = [];
  const topSeed = seedNames[0];
  if (topSeed) reasons.push(`Because you liked ${topSeed}`);
  for (const r of rec.reasons.slice(0, 2)) reasons.push(r);
  return reasons.slice(0, 3);
}

function dedupe(arr: string[]): string[] {
  return [...new Set(arr)];
}
