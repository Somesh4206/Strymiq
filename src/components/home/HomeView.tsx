"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { Sparkles, TrendingUp, Tv } from "lucide-react";
import { fetchSchedule, fetchShowEmbedded } from "@/api/tvmaze";
import { fetchMovies } from "@/api/catalogue";
import { HeroBanner } from "@/components/home/HeroBanner";
import { ShowRail } from "@/components/show/ShowRail";
import { MovieRail } from "@/components/movies/MovieRail";
import { GenreChip } from "@/components/show/GenreChips";
import { ShowCard } from "@/components/show/ShowCard";
import { EmptyState, OfflineBanner } from "@/components/feedback/StateViews";
import { HeroSkeleton, RailSkeleton } from "@/components/feedback/Skeletons";
import { useCatalogue } from "@/hooks/useCatalogue";
import { useFetch } from "@/hooks/useFetch";
import { useDocumentTitle } from "@/hooks/useDocumentTitle";
import { hashHref, navigate } from "@/hooks/useHashRoute";
import { GENRES } from "@/lib/constants";
import { recommendShows, seedsFromPrefs, seedsFromWatchlist } from "@/lib/recommendations";
import { STORAGE_KEYS } from "@/lib/constants";
import type { Recommendation, TvmazeShow } from "@/lib/types";
import { usePrefs } from "@/context/PrefsContext";
import { useWatchlist } from "@/context/WatchlistContext";
import { readStored } from "@/utils/storage";
import { sanitizeSummary, excerpt } from "@/utils/sanitize";

interface HeroFeature {
  show: TvmazeShow;
  backdrop?: string | null;
}

export function HomeView() {
  useDocumentTitle("Discover");
  const { data: pool, loading, error, offline, refetch } = useCatalogue(3);
  const { entries } = useWatchlist();
  const { prefs } = usePrefs();
  const [recentlyViewed, setRecentlyViewed] = useState<TvmazeShow[]>([]);

  // Today's schedule → "New & Upcoming" rail.
  const { data: schedule } = useFetch(
    useCallback((signal: AbortSignal) => fetchSchedule(signal), []),
    [],
  );

  // Rights-approved movie catalogue → "Movies — free to watch" rail.
  const { data: freeMovies } = useFetch(
    useCallback((signal: AbortSignal) => fetchMovies(signal), []),
    [],
  );

  // Recently viewed (stored locally by the details page).
  useEffect(() => {
    const raw = readStored<{ id: number; name: string; image: unknown }[]>(
      STORAGE_KEYS.recentlyViewed,
      (v) =>
        Array.isArray(v)
          ? v.filter((x) => x && typeof x.id === "number" && typeof x.name === "string").slice(0, 20)
          : null,
    );
    if (raw?.length) {
      const shows: TvmazeShow[] = raw.map((r) => ({
        id: r.id,
        name: r.name,
        image: (r.image ?? null) as TvmazeShow["image"],
        rating: { average: null },
        genres: [],
        status: "",
        url: "",
        type: "",
        language: null,
        runtime: null,
        averageRuntime: null,
        premiered: null,
        ended: null,
        officialSite: null,
        weight: 0,
        network: null,
        webChannel: null,
        summary: null,
        updated: 0,
      }));
      setRecentlyViewed(shows);
    }
  }, []);

  /* ---- Derived rails (memoized; pool ~750 shows) ---- */
  const rails = useMemo(() => {
    if (!pool?.length) return null;
    const withPosters = pool.filter((s) => s.image?.medium);

    const byWeight = [...withPosters].sort((a, b) => b.weight - a.weight);
    const trending = byWeight.slice(0, 18);

    const topRated = [...withPosters]
      .filter((s) => (s.rating?.average ?? 0) >= 8)
      .sort((a, b) => (b.rating?.average ?? 0) - (a.rating?.average ?? 0))
      .slice(0, 18);

    const byGenre = (genre: string) =>
      withPosters
        .filter((s) => s.genres?.includes(genre))
        .sort((a, b) => b.weight - a.weight)
        .slice(0, 18);

    const upcoming = (schedule ?? [])
      .map((item) => item.show)
      .filter((s) => s?.id && s.image?.medium)
      .filter((s, i, arr) => arr.findIndex((x) => x.id === s.id) === i)
      .sort((a, b) => b.weight - a.weight)
      .slice(0, 18);

    return { trending, topRated, byGenre, upcoming, pool: withPosters };
  }, [pool, schedule]);

  /* ---- Hero: top 3 trending picks with their best landscape artwork ---- */
  const [heroFeatures, setHeroFeatures] = useState<HeroFeature[]>([]);
  useEffect(() => {
    if (!rails || heroFeatures.length) return;
    let cancelled = false;
    const candidates = rails.trending
      .filter((s) => (s.rating?.average ?? 0) >= 7.5)
      .slice(0, 6);

    (async () => {
      const features: HeroFeature[] = [];
      for (const show of candidates.slice(0, 3)) {
        try {
          const { data } = await fetchShowEmbedded(show.id);
          if (cancelled) return;
          const images = data._embedded?.images ?? [];
          const backdrop =
            images.find((i) => i.type === "background")?.resolutions.original.url ??
            images.find((i) => i.type === "banner")?.resolutions.original.url ??
            null;
          features.push({ show: { ...data, image: data.image ?? show.image }, backdrop });
        } catch {
          if (cancelled) return;
          features.push({ show, backdrop: show.image?.original ?? null });
        }
      }
      if (!cancelled && features.length) setHeroFeatures(features);
    })();

    return () => {
      cancelled = true;
    };
  }, [rails, heroFeatures.length]);

  /* ---- Personalized recommendations ---- */
  const recommendations = useMemo<{ recs: Recommendation[]; topSeedName?: string } | null>(() => {
    if (!rails) return null;
    const seeds = [
      ...seedsFromWatchlist(entries),
      ...seedsFromPrefs(prefs),
    ];
    if (!seeds.length) return null;
    const recs = recommendShows({
      pool: rails.pool,
      seeds,
      watchlist: entries,
      recentlyViewed: [],
      prefs,
      limit: 18,
    });
    const topSeedName = seeds.find((s) => s.showId > 0)?.name;
    return { recs, topSeedName };
  }, [rails, entries, prefs]);

  const watchlistShows = useMemo(
    () =>
      entries
        .filter((e) => e.show?.image?.medium || e.show?.name)
        .slice(0, 18)
        .map((e) => ({
          id: e.showId,
          name: e.show.name,
          image: e.show.image,
          rating: { average: e.show.rating },
          genres: e.show.genres ?? [],
          status: e.show.status ?? "",
          url: "",
          type: "",
          language: e.show.language ?? null,
          runtime: e.show.runtime ?? null,
          averageRuntime: e.show.runtime ?? null,
          premiered: e.show.premiered ?? null,
          ended: null,
          officialSite: null,
          weight: 0,
          network: e.show.network ? { name: e.show.network } : null,
          webChannel: null,
          summary: null,
          updated: 0,
        } satisfies TvmazeShow)),
    [entries],
  );

  if (error) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-10 md:px-6">
        <EmptyState
          title="Couldn't load the catalogue"
          description={error}
          icon={<Tv className="size-6" aria-hidden />}
          action={
            <button
              type="button"
              onClick={refetch}
              className="rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground hover:bg-primary/90"
            >
              Try again
            </button>
          }
        />
      </div>
    );
  }

  return (
    <div className="pb-10">
      {offline ? (
        <div className="px-4 pt-4 md:px-6">
          <OfflineBanner />
        </div>
      ) : null}

      {loading || !rails ? <HeroSkeleton /> : <HeroBanner features={heroFeatures} />}

      <div className="mx-auto max-w-7xl px-4 pt-8 md:px-6">
        {/* Genre chips */}
        <section aria-label="Browse by genre" className="mb-10">
          <h2 className="mb-3 flex items-center gap-2 text-lg font-bold tracking-tight md:text-xl">
            <Sparkles className="size-5 text-primary" aria-hidden />
            Browse by genre
          </h2>
          <div className="flex flex-wrap gap-2">
            {GENRES.map((genre) => (
              <GenreChip key={genre} genre={genre} />
            ))}
          </div>
        </section>

        {freeMovies?.length ? (
          <MovieRail
            title="Movies — free to watch"
            movies={freeMovies.slice(0, 18)}
            seeAllHref="/movies"
          />
        ) : null}

        {loading || !rails ? (
          <>
            <RailSkeleton />
            <RailSkeleton />
            <RailSkeleton />
          </>
        ) : (
          <>
            {watchlistShows.length ? (
              <ShowRail title="Your Watchlist" shows={watchlistShows} seeAllHref="/watchlist" />
            ) : null}

            {recommendations && recommendations.recs.length ? (
              <section className="mb-10">
                <div className="mb-4 flex items-center justify-between">
                  <h2 className="text-lg font-bold tracking-tight text-foreground md:text-xl">
                    {recommendations.topSeedName
                      ? `Because you liked ${recommendations.topSeedName}`
                      : "Recommended for You"}
                  </h2>
                  <a
                    href={hashHref("/settings")}
                    onClick={(e) => {
                      e.preventDefault();
                      navigate("/settings");
                    }}
                    className="text-sm font-medium text-muted-foreground hover:text-primary"
                  >
                    Tune preferences
                  </a>
                </div>
                <div className="no-scrollbar flex snap-x gap-4 overflow-x-auto pb-2">
                  {recommendations.recs.map((rec) => (
                    <div key={rec.show.id} className="w-[9.5rem] shrink-0 snap-start sm:w-44">
                      <ShowCard show={rec.show} reason={rec.reasons[0]} />
                    </div>
                  ))}
                </div>
              </section>
            ) : null}

            {recentlyViewed.length ? (
              <ShowRail title="Continue Discovering" shows={recentlyViewed} />
            ) : null}

            <ShowRail title="Trending Now" shows={rails.trending} seeAllHref="/browse?sort=popularity" />

            {rails.upcoming.length ? (
              <ShowRail title="New &amp; Upcoming" shows={rails.upcoming} seeAllHref="/browse?status=running" />
            ) : null}

            <ShowRail title="Top Rated" shows={rails.topRated} seeAllHref="/browse?sort=rating" />
            <ShowRail title="Popular Drama" shows={rails.byGenre("Drama")} seeAllHref="/browse?genres=Drama" />
            <ShowRail title="Popular Comedy" shows={rails.byGenre("Comedy")} seeAllHref="/browse?genres=Comedy" />
            <ShowRail
              title="Sci-Fi &amp; Fantasy"
              shows={[...rails.byGenre("Science-Fiction"), ...rails.byGenre("Fantasy")].slice(0, 18)}
              seeAllHref="/browse?genres=Science-Fiction,Fantasy"
            />
          </>
        )}
      </div>
    </div>
  );
}
