"use client";

import { memo, useRef } from "react";
import { ChevronLeft, ChevronRight, MoveRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { MovieCard } from "@/components/movies/MovieCard";
import { hashHref } from "@/hooks/useHashRoute";
import type { MovieSummaryDto } from "@/lib/types";
import { cn } from "@/lib/utils";

/**
 * Horizontal, scroll-snapping movie rail with desktop arrow controls —
 * mirrors ShowRail so movies and shows feel like one product.
 */
export const MovieRail = memo(function MovieRail({
  title,
  movies,
  seeAllHref,
  className,
}: {
  title: string;
  movies: MovieSummaryDto[];
  seeAllHref?: string;
  className?: string;
}) {
  const scroller = useRef<HTMLDivElement>(null);

  const scrollBy = (dir: 1 | -1) => {
    const el = scroller.current;
    if (!el) return;
    el.scrollBy({ left: dir * Math.max(el.clientWidth * 0.8, 320), behavior: "smooth" });
  };

  if (!movies.length) return null;

  const railId = `movie-rail-${title.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`;

  return (
    <section aria-labelledby={railId} className={cn("mb-10", className)}>
      <div className="mb-4 flex items-center justify-between gap-3">
        <h2 id={railId} className="text-lg font-bold tracking-tight text-foreground md:text-xl">
          {title}
        </h2>
        <div className="flex items-center gap-2">
          {seeAllHref ? (
            <a
              href={hashHref(seeAllHref)}
              className="flex items-center gap-1 rounded-md px-1 text-sm font-medium text-muted-foreground transition-colors hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              See all <MoveRight className="size-4" aria-hidden />
            </a>
          ) : null}
          <div className="hidden gap-1 md:flex">
            <Button
              size="icon"
              variant="outline"
              aria-label={`Scroll ${title} left`}
              onClick={() => scrollBy(-1)}
              className="size-8 rounded-lg"
            >
              <ChevronLeft className="size-4" aria-hidden />
            </Button>
            <Button
              size="icon"
              variant="outline"
              aria-label={`Scroll ${title} right`}
              onClick={() => scrollBy(1)}
              className="size-8 rounded-lg"
            >
              <ChevronRight className="size-4" aria-hidden />
            </Button>
          </div>
        </div>
      </div>

      <div
        ref={scroller}
        role="list"
        tabIndex={0}
        aria-label={`${title} movies`}
        className="no-scrollbar flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-smooth rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        {movies.map((movie, i) => (
          <div role="listitem" key={movie.id} className="w-[9.5rem] shrink-0 snap-start sm:w-44">
            <MovieCard movie={movie} eager={i < 6} />
          </div>
        ))}
      </div>
    </section>
  );
});
