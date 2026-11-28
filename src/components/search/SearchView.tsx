"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { SearchX, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { SlidersHorizontal } from "lucide-react";
import { SearchBar } from "@/components/search/SearchBar";
import { ShowGrid } from "@/components/show/ShowGrid";
import { GenreChip } from "@/components/show/GenreChips";
import { EmptyState, OfflineBanner } from "@/components/feedback/StateViews";
import { ShowGridSkeleton } from "@/components/feedback/Skeletons";
import {
  ActiveFilterChips,
  BrowseFiltersPanel,
  EMPTY_FILTERS,
  countActiveFilters,
  type CatalogueFilters,
} from "@/components/browse/BrowseFilters";
import { searchShows } from "@/api/tvmaze";
import { useDebounce } from "@/hooks/useDebounce";
import { useDocumentTitle } from "@/hooks/useDocumentTitle";
import { useFetch } from "@/hooks/useFetch";
import { useHashRoute } from "@/hooks/useHashRoute";
import { SEARCH_DEBOUNCE_MS, statusToBucket } from "@/lib/constants";
import type { TvmazeShow } from "@/lib/types";

const POPULAR_QUERIES = ["dark", "better call saul", "the last of us", "severance", "arcane"];

/** Search results page with live debounced query + refinements. */
export function SearchView() {
  useDocumentTitle("Search");
  const route = useHashRoute();
  const urlQuery = route.query.get("q") ?? "";
  const [input, setInput] = useState(urlQuery);
  const debounced = useDebounce(input.trim(), SEARCH_DEBOUNCE_MS);
  const [filters, setFilters] = useState<CatalogueFilters>(EMPTY_FILTERS);
  const [filtersOpen, setFiltersOpen] = useState(false);

  // Keep local input in sync when arriving with ?q= from elsewhere.
  useEffect(() => {
    setInput(urlQuery);
  }, [urlQuery]);

  // Mirror the debounced query into the URL (replace, no history spam).
  useEffect(() => {
    if (debounced === urlQuery) return;
    const qs = debounced ? `?q=${encodeURIComponent(debounced)}` : "";
    window.history.replaceState(
      null,
      "",
      `${window.location.pathname}${window.location.search}#/search${qs}`,
    );
  }, [debounced, urlQuery]);

  const { data, loading, error, offline, refetch } = useFetch(
    useCallback(
      (signal: AbortSignal) =>
        debounced ? searchShows(debounced, signal) : Promise.resolve({ data: [], offline: false }),
      [debounced],
    ),
    [debounced],
  );

  const results = useMemo(() => {
    const shows = (data ?? []).map((r) => r.show);
    return shows.filter((show) => {
      if (filters.genres.length && !filters.genres.every((g) => show.genres?.includes(g))) return false;
      if (filters.status && statusToBucket(show.status) !== filters.status) return false;
      if (filters.language && show.language !== filters.language) return false;
      if (filters.minRating > 0 && (show.rating?.average ?? 0) < filters.minRating) return false;
      if (filters.yearFrom || filters.yearTo) {
        const year = show.premiered ? parseInt(show.premiered.slice(0, 4), 10) : NaN;
        if (!Number.isFinite(year)) return false;
        if (filters.yearFrom && year < filters.yearFrom) return false;
        if (filters.yearTo && year > filters.yearTo) return false;
      }
      return true;
    });
  }, [data, filters]);

  const hasQuery = debounced.length > 0;

  return (
    <div className="mx-auto max-w-7xl px-4 pb-16 pt-8 md:px-6">
      {offline ? <OfflineBanner className="mb-6" /> : null}

      <h1 className="text-2xl font-black tracking-tight text-foreground md:text-3xl">Search</h1>
      <p className="mt-1 text-sm text-muted-foreground">
        Debounced live search across TVMaze&apos;s catalogue with request cancellation.
      </p>

      <div className="mt-5 md:max-w-xl">
        <SearchBar autoFocus onNavigate={() => undefined} className="md:w-full" />
      </div>

      {/* Mobile refinements */}
      <div className="mt-4 flex items-center justify-between gap-3 md:hidden">
        <Sheet open={filtersOpen} onOpenChange={setFiltersOpen}>
          <SheetTrigger asChild>
            <Button variant="outline" size="sm" className="gap-2 rounded-xl">
              <SlidersHorizontal className="size-4" aria-hidden />
              Refine
              {countActiveFilters(filters) > 0 ? (
                <span className="rounded-full bg-primary px-2 py-0.5 text-[11px] font-bold text-primary-foreground">
                  {countActiveFilters(filters)}
                </span>
              ) : null}
            </Button>
          </SheetTrigger>
          <SheetContent side="left" className="w-80 overflow-y-auto p-0">
            <SheetHeader className="border-b border-border px-5 py-4">
              <SheetTitle className="text-base">Refine results</SheetTitle>
            </SheetHeader>
            <div className="p-5">
              <BrowseFiltersPanel value={filters} onChange={setFilters} />
            </div>
          </SheetContent>
        </Sheet>
      </div>

      <div className="mt-6 flex flex-col gap-6 lg:flex-row">
        <aside className="hidden w-64 shrink-0 lg:block" aria-label="Search filters">
          <div className="sticky top-24 rounded-2xl border border-border bg-card p-5">
            <BrowseFiltersPanel value={filters} onChange={setFilters} />
          </div>
        </aside>

        <div className="min-w-0 flex-1">
          <div className="mb-4">
            <ActiveFilterChips filters={filters} onChange={setFilters} />
          </div>

          {error ? (
            <EmptyState
              title="Search failed"
              description={error}
              icon={<SearchX className="size-6" aria-hidden />}
              action={<Button onClick={refetch} className="rounded-xl">Try again</Button>}
            />
          ) : !hasQuery ? (
            <EmptyState
              title="What are you in the mood for?"
              description="Start typing above — suggestions appear as you type, and recent searches are remembered on this device."
              icon={<Sparkles className="size-6" aria-hidden />}
            />
          ) : loading ? (
            <ShowGridSkeleton count={10} />
          ) : results.length ? (
            <>
              <p className="mb-4 text-sm text-muted-foreground" aria-live="polite">
                {results.length} result{results.length === 1 ? "" : "s"} for “{debounced}”
              </p>
              <ShowGrid shows={results} />
            </>
          ) : (
            <EmptyState
              title={`No results for “${debounced}”`}
              description="Check the spelling or try a broader term. Here are some popular searches instead:"
              icon={<SearchX className="size-6" aria-hidden />}
              action={
                <div className="flex flex-wrap justify-center gap-2">
                  {POPULAR_QUERIES.map((q) => (
                    <GenreChip
                      key={q}
                      genre={q}
                      onClick={() => setInput(q)}
                    />
                  ))}
                </div>
              }
            />
          )}
        </div>
      </div>
    </div>
  );
}
