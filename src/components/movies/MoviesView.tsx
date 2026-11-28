"use client";

import { useCallback } from "react";
import { Clapperboard, ShieldCheck } from "lucide-react";
import { MovieCatalogue } from "@/components/movies/MovieCatalogue";
import { fetchMovies } from "@/api/catalogue";
import { useFetch } from "@/hooks/useFetch";
import { useDocumentTitle } from "@/hooks/useDocumentTitle";

/** The #/movies route — the full free & legal movie catalogue. */
export function MoviesView() {
  useDocumentTitle("Movies");
  const { data: movies, offline, error, loading, refetch } = useFetch(
    useCallback((signal: AbortSignal) => fetchMovies(signal), []),
    [],
  );

  return (
    <div className="mx-auto max-w-7xl px-4 pb-16 pt-8 md:px-6">
      <header className="mb-8">
        <div className="flex items-center gap-3">
          <span className="flex size-11 items-center justify-center rounded-2xl border border-border bg-card shadow-sm">
            <Clapperboard className="size-5 text-primary" aria-hidden />
          </span>
          <h1 className="text-2xl font-black tracking-tight text-foreground md:text-3xl">
            Movies — free &amp; legal
          </h1>
        </div>
        <p className="mt-3 flex max-w-2xl items-start gap-2 text-sm leading-relaxed text-muted-foreground">
          <ShieldCheck className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden />
          A curated shelf of public-domain and openly licensed films, streamed with permission.
          Every title is rights-reviewed before it appears here — nothing is scraped or embedded
          from unofficial sources.
        </p>
      </header>

      <MovieCatalogue
        movies={movies ?? []}
        loading={loading}
        offline={offline}
        error={error}
        refetch={refetch}
      />
    </div>
  );
}
