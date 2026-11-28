"use client";

import { memo, useState } from "react";
import { Film } from "lucide-react";
import type { MovieSummaryDto } from "@/lib/types";
import { cn } from "@/lib/utils";

/**
 * Poster image with a graceful, CLS-free fallback when a movie has no
 * artwork (or it fails to load). Shared by cards, rails, and details.
 */
export const MoviePoster = memo(function MoviePoster({
  movie,
  className,
  eager = false,
}: {
  movie: Pick<MovieSummaryDto, "title" | "posterUrl">;
  className?: string;
  eager?: boolean;
}) {
  const [failed, setFailed] = useState(false);
  const showImage = Boolean(movie.posterUrl) && !failed;

  return showImage ? (
    // eslint-disable-next-line @next/next/no-img-element -- remote catalogue artwork, plain img by design
    <img
      src={movie.posterUrl}
      alt={`${movie.title} poster`}
      loading={eager ? "eager" : "lazy"}
      decoding="async"
      onError={() => setFailed(true)}
      className={cn("bg-muted", className)}
    />
  ) : (
    <div
      role="img"
      aria-label={`${movie.title} poster placeholder`}
      className={cn(
        "flex flex-col items-center justify-center gap-2 bg-gradient-to-br from-primary/20 via-card to-primary/5 p-3 text-center",
        className,
      )}
    >
      <Film className="size-8 text-primary/70" aria-hidden />
      <span className="line-clamp-3 text-xs font-semibold text-muted-foreground">
        {movie.title}
      </span>
    </div>
  );
});
