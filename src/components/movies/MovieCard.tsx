"use client";

import { memo } from "react";
import { Badge } from "@/components/ui/badge";
import { Clock, Film, Play } from "lucide-react";
import { MoviePoster } from "@/components/movies/MoviePoster";
import { hashHref } from "@/hooks/useHashRoute";
import type { MovieSummaryDto } from "@/lib/types";
import { cn } from "@/lib/utils";
import { formatRuntime } from "@/utils/format";

/**
 * The movie-catalogue card: poster, title, year · license, and a clear
 * playable/not-yet state. Memoized because rails render many of these.
 */
export const MovieCard = memo(function MovieCard({
  movie,
  className,
  eager = false,
}: {
  movie: MovieSummaryDto;
  className?: string;
  eager?: boolean;
}) {
  const playable = movie.playable;
  const meta = [
    movie.releaseYear ? String(movie.releaseYear) : null,
    movie.durationSeconds > 0 ? formatRuntime(Math.round(movie.durationSeconds / 60)) : null,
    movie.licenseLabel,
  ]
    .filter(Boolean)
    .join(" · ");

  return (
    <article className={cn("group relative w-full", className)}>
      <a
        href={hashHref(`/movie/${movie.id}`)}
        className="block rounded-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        aria-label={`${movie.title}${movie.releaseYear ? ` (${movie.releaseYear})` : ""}${
          playable ? " — free to watch" : " — not yet available"
        }`}
      >
        <div className="relative overflow-hidden rounded-2xl border border-border/70 bg-card shadow-sm transition-all duration-300 group-hover:-translate-y-1 group-hover:border-primary/50 group-hover:shadow-lg group-hover:shadow-primary/10">
          <MoviePoster
            movie={movie}
            eager={eager}
            className="aspect-[2/3] w-full object-cover"
          />

          {/* Gradient + play affordance on hover (touch: focus-within) */}
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100 group-focus-within:opacity-100" />

          <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
            <span
              className="flex size-12 items-center justify-center rounded-full bg-white/95 text-black shadow-xl transition-all duration-300 group-hover:scale-110 group-focus-within:scale-110"
              aria-hidden
            >
              {playable ? (
                <Play className="size-5 fill-current pl-0.5" />
              ) : (
                <Clock className="size-5" />
              )}
            </span>
          </div>

          <Badge
            variant="secondary"
            className={
              playable
                ? "absolute left-2 top-2 border-black/40 bg-black/60 text-[11px] font-semibold text-emerald-300 backdrop-blur-sm"
                : "absolute left-2 top-2 border-black/40 bg-black/60 text-[11px] font-semibold text-amber-200 backdrop-blur-sm"
            }
          >
            {playable ? "Free" : "Soon"}
          </Badge>

          {movie.trailerAvailable ? (
            <Badge
              variant="secondary"
              className="absolute right-2 top-2 gap-1 border-black/40 bg-black/60 text-[11px] font-semibold text-white/95 backdrop-blur-sm"
            >
              <Film className="size-3" aria-hidden />
              Trailer
            </Badge>
          ) : null}
        </div>

        <div className="mt-2.5 px-0.5">
          <h3 className="truncate text-sm font-semibold text-foreground transition-colors group-hover:text-primary">
            {movie.title}
          </h3>
          <p className="mt-0.5 truncate text-xs text-muted-foreground">{meta || "Movie"}</p>
        </div>
      </a>
    </article>
  );
});
