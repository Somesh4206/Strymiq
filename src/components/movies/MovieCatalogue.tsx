"use client";

import { useMemo, useState } from "react";
import { Clapperboard, Search, SearchX } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { MovieCard } from "@/components/movies/MovieCard";
import { EmptyState, OfflineBanner } from "@/components/feedback/StateViews";
import { ShowGridSkeleton } from "@/components/feedback/Skeletons";
import type { MovieSummaryDto } from "@/lib/types";

/**
 * The shared movie-catalogue experience: instant title search + responsive
 * grid + honest empty/offline/error states. Used by the #/movies view and
 * embedded as the "Movies" tab of Browse.
 */
export function MovieCatalogue({
  movies,
  loading,
  offline,
  error,
  refetch,
}: {
  movies: MovieSummaryDto[];
  loading: boolean;
  offline: boolean;
  error: string | null;
  refetch: () => void;
}) {
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return q ? movies.filter((m) => m.title.toLowerCase().includes(q)) : movies;
  }, [movies, query]);

  return (
    <div>
      {offline ? <OfflineBanner className="mb-6" /> : null}

      <div className="mb-6 max-w-md">
        <label htmlFor="movie-search" className="sr-only">
          Search movies by title
        </label>
        <div className="relative">
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden
          />
          <Input
            id="movie-search"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search movies by title…"
            className="rounded-xl pl-10"
            autoComplete="off"
          />
        </div>
      </div>

      {error ? (
        <EmptyState
          title="Couldn't load the movie catalogue"
          description={error}
          icon={<Clapperboard className="size-6" aria-hidden />}
          action={
            <Button onClick={refetch} className="rounded-xl">
              Try again
            </Button>
          }
        />
      ) : loading ? (
        <ShowGridSkeleton count={12} />
      ) : filtered.length ? (
        <>
          <p className="mb-4 text-sm text-muted-foreground" aria-live="polite">
            {filtered.length.toLocaleString()} {filtered.length === 1 ? "title" : "titles"}
            {query ? ` matching “${query.trim()}”` : ""}
          </p>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6">
            {filtered.map((movie, i) => (
              <MovieCard key={movie.id} movie={movie} eager={i < 6} />
            ))}
          </div>
        </>
      ) : movies.length ? (
        <EmptyState
          title="No movies match that search"
          description={`Nothing in the current catalogue matches “${query.trim()}”. Try a shorter search term.`}
          icon={<SearchX className="size-6" aria-hidden />}
          action={
            <Button variant="outline" onClick={() => setQuery("")} className="rounded-xl">
              Clear search
            </Button>
          }
        />
      ) : (
        <EmptyState
          title="The movie shelf is empty"
          description="Movies appear here only after each title clears an individual rights review (public domain or an open license). The shelf fills as reviews complete."
          icon={<Clapperboard className="size-6" aria-hidden />}
        />
      )}

      <p className="mt-10 text-xs leading-relaxed text-muted-foreground">
        Every title in this catalogue is individually rights-reviewed before publication — public
        domain, Creative Commons, or other explicit licenses — and playback is always free. No
        account is required to watch.
      </p>
    </div>
  );
}
