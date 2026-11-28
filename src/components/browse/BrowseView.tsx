"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Clapperboard, Compass, SlidersHorizontal, Tv } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ShowGrid } from "@/components/show/ShowGrid";
import { MovieCatalogue } from "@/components/movies/MovieCatalogue";
import { EmptyState, OfflineBanner } from "@/components/feedback/StateViews";
import { ShowGridSkeleton } from "@/components/feedback/Skeletons";
import { fetchMovies } from "@/api/catalogue";
import {
  ActiveFilterChips,
  BrowseFiltersPanel,
  countActiveFilters,
  EMPTY_FILTERS,
  filtersToQuery,
  queryToFilters,
  type CatalogueFilters,
} from "@/components/browse/BrowseFilters";
import { useCatalogue } from "@/hooks/useCatalogue";
import { useFetch } from "@/hooks/useFetch";
import { useDocumentTitle } from "@/hooks/useDocumentTitle";
import { useInfiniteScroll } from "@/hooks/useInfiniteScroll";
import { useHashRoute } from "@/hooks/useHashRoute";
import { SORT_OPTIONS, statusToBucket } from "@/lib/constants";
import type { TvmazeShow } from "@/lib/types";

function applyFilters(shows: TvmazeShow[], f: CatalogueFilters): TvmazeShow[] {
  const from = f.yearFrom || 0;
  const to = f.yearTo || 0;
  return shows.filter((show) => {
    if (f.genres.length && !f.genres.every((g) => show.genres?.includes(g))) return false;
    if (f.status && statusToBucket(show.status) !== f.status) return false;
    if (f.language && show.language !== f.language) return false;
    if (from || to) {
      const year = show.premiered ? parseInt(show.premiered.slice(0, 4), 10) : NaN;
      if (!Number.isFinite(year)) return false;
      if (from && year < from) return false;
      if (to && year > to) return false;
    }
    if (f.minRating > 0 && (show.rating?.average ?? 0) < f.minRating) return false;
    return true;
  });
}

function sortShows(shows: TvmazeShow[], sort: string): TvmazeShow[] {
  const copy = [...shows];
  switch (sort) {
    case "rating":
      return copy.sort((a, b) => (b.rating?.average ?? 0) - (a.rating?.average ?? 0));
    case "premiere-desc":
      return copy.sort((a, b) => (b.premiered ?? "").localeCompare(a.premiered ?? ""));
    case "premiere-asc":
      return copy.sort((a, b) => (a.premiered ?? "9999").localeCompare(b.premiered ?? "9999"));
    case "title":
      return copy.sort((a, b) => a.name.localeCompare(b.name));
    case "updated":
      return copy.sort((a, b) => (b.updated ?? 0) - (a.updated ?? 0));
    default:
      return copy.sort((a, b) => (b.weight ?? 0) - (a.weight ?? 0));
  }
}

/** Full catalogue with faceted filters, sorting, and URL-shareable state. */
export function BrowseView() {
  useDocumentTitle("Browse");
  const route = useHashRoute();
  const { data: pool, loading, error, offline, refetch, canLoadMore, loadMore, pages } = useCatalogue(3);

  // TV Shows ↔ Movies catalogue switch (TV keeps all its filters untouched).
  const [mode, setMode] = useState<"tv" | "movies">("tv");

  // Filters live in the URL query — shareable and refresh-safe.
  const [filters, setFilters] = useState<CatalogueFilters>(EMPTY_FILTERS);
  const [sort, setSort] = useState("popularity");
  const [filtersOpen, setFiltersOpen] = useState(false);
  const initialSync = useRef(false);

  // Sync state from the URL whenever the hash route changes externally.
  useEffect(() => {
    const { filters: f, sort: s } = queryToFilters(route.query);
    setFilters(f);
    setSort(s);
    initialSync.current = true;
  }, [route.full]);  

  // Write filter changes back to the URL without spamming browser history.
  const updateUrl = useCallback(
    (f: CatalogueFilters, s: string) => {
      const qs = filtersToQuery(f, s);
      const target = `${window.location.pathname}${window.location.search}#/browse${qs ? `?${qs}` : ""}`;
      window.history.replaceState(null, "", target);
    },
    [],
  );

  const onFiltersChange = useCallback(
    (f: CatalogueFilters) => {
      setFilters(f);
      updateUrl(f, sort);
    },
    [sort, updateUrl],
  );

  const onSortChange = useCallback(
    (s: string) => {
      setSort(s);
      updateUrl(filters, s);
    },
    [filters, updateUrl],
  );

  const results = useMemo(
    () => sortShows(applyFilters(pool ?? [], filters), sort),
    [pool, filters, sort],
  );

  const sentinelRef = useInfiniteScroll(loadMore, canLoadMore && !loading, loading);

  if (error) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-12 md:px-6">
        <EmptyState
          title="Couldn't load the catalogue"
          description={error}
          icon={<Compass className="size-6" aria-hidden />}
          action={
            <Button onClick={refetch} className="rounded-xl">
              Try again
            </Button>
          }
        />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 pb-16 pt-8 md:px-6">
      {offline ? <OfflineBanner className="mb-6" /> : null}

      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black tracking-tight text-foreground md:text-3xl">
            Browse the catalogue
          </h1>
          <p className="mt-1 text-sm text-muted-foreground" aria-live="polite">
            {mode === "movies"
              ? "Public-domain and openly licensed films — every title rights-reviewed."
              : loading
                ? "Loading shows…"
                : `${results.length.toLocaleString()} shows · ${(pages * 250).toLocaleString()} loaded`}
            {mode === "tv" && countActiveFilters(filters) > 0 ? " (filtered)" : ""}
          </p>
        </div>

        {/* TV-mode-only controls: mobile filter drawer + sort */}
        {mode === "tv" ? (
        <div className="flex items-center gap-2">
          {/* Mobile filter drawer */}
          <Sheet open={filtersOpen} onOpenChange={setFiltersOpen}>
            <SheetTrigger asChild>
              <Button variant="outline" className="gap-2 rounded-xl lg:hidden">
                <SlidersHorizontal className="size-4" aria-hidden />
                Filters
                {countActiveFilters(filters) > 0 ? (
                  <span className="ml-1 rounded-full bg-primary px-2 py-0.5 text-[11px] font-bold text-primary-foreground">
                    {countActiveFilters(filters)}
                  </span>
                ) : null}
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="w-80 overflow-y-auto p-0">
              <SheetHeader className="border-b border-border px-5 py-4">
                <SheetTitle className="text-base">Refine catalogue</SheetTitle>
              </SheetHeader>
              <div className="p-5">
                <BrowseFiltersPanel value={filters} onChange={onFiltersChange} />
              </div>
            </SheetContent>
          </Sheet>

          <div className="w-44">
            <Label className="sr-only" htmlFor="browse-sort">Sort by</Label>
            <Select value={sort} onValueChange={onSortChange}>
              <SelectTrigger id="browse-sort" className="rounded-xl" aria-label="Sort catalogue">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {SORT_OPTIONS.map((opt) => (
                  <SelectItem key={opt.value} value={opt.value}>
                    {opt.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
        ) : null}
      </div>

      {/* Catalogue mode switch: TV Shows ↔ Movies */}
      <div className="mb-6">
        <Tabs value={mode} onValueChange={(v) => setMode(v as "tv" | "movies")}>
          <TabsList className="rounded-xl p-1">
            <TabsTrigger value="tv" className="gap-2 rounded-lg px-4">
              <Tv className="size-4" aria-hidden />
              TV Shows
            </TabsTrigger>
            <TabsTrigger value="movies" className="gap-2 rounded-lg px-4">
              <Clapperboard className="size-4" aria-hidden />
              Movies
            </TabsTrigger>
          </TabsList>
        </Tabs>
      </div>

      {mode === "movies" ? (
        <MoviesSection />
      ) : (
        <>
      <div className="mb-4">
        <ActiveFilterChips filters={filters} onChange={onFiltersChange} />
      </div>

      <div className="flex gap-8">
        {/* Desktop filter sidebar */}
        <aside className="hidden w-64 shrink-0 lg:block" aria-label="Catalogue filters">
          <div className="sticky top-24 max-h-[calc(100vh-8rem)] overflow-y-auto rounded-2xl border border-border bg-card p-5">
            <BrowseFiltersPanel value={filters} onChange={onFiltersChange} />
          </div>
        </aside>

        <div className="min-w-0 flex-1">
          {loading && !pool?.length ? (
            <ShowGridSkeleton count={18} />
          ) : results.length ? (
            <>
              <ShowGrid shows={results} />
              <div ref={sentinelRef} className="h-4" aria-hidden />
              {canLoadMore ? (
                <div className="mt-8 flex justify-center">
                  <Button
                    variant="outline"
                    size="lg"
                    onClick={loadMore}
                    disabled={loading}
                    className="rounded-xl px-8"
                  >
                    {loading ? "Loading…" : "Load more shows"}
                  </Button>
                </div>
              ) : (
                <p className="mt-8 text-center text-sm text-muted-foreground">
                  That&apos;s everything loaded — refine filters to explore further.
                </p>
              )}
            </>
          ) : (
            <EmptyState
              title="No shows match these filters"
              description="Try removing a genre or widening the year range — the catalogue has 750+ shows ready."
              action={
                <Button variant="outline" onClick={() => onFiltersChange(EMPTY_FILTERS)} className="rounded-xl">
                  Clear filters
                </Button>
              }
            />
          )}
        </div>
      </div>
        </>
      )}
    </div>
  );
}

/** The "Movies" tab of Browse — the shared movie catalogue experience. */
function MoviesSection() {
  const { data: movies, loading, error, offline, refetch } = useFetch(
    useCallback((signal: AbortSignal) => fetchMovies(signal), []),
    [],
  );
  return (
    <MovieCatalogue
      movies={movies ?? []}
      loading={loading}
      offline={offline}
      error={error}
      refetch={refetch}
    />
  );
}
