"use client";

import { memo } from "react";
import { Check, Plus, Star } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { PosterImage } from "@/components/show/PosterImage";
import { hashHref } from "@/hooks/useHashRoute";
import { useWatchlist } from "@/context/WatchlistContext";
import { statusToBucket } from "@/lib/constants";
import type { TvmazeShow, WatchStatus } from "@/lib/types";
import { formatRating } from "@/utils/format";
import { cn } from "@/lib/utils";

/**
 * The core catalogue card: poster, title, rating, genres, and a one-tap
 * watchlist toggle. Memoized because rails render dozens of these.
 */
export const ShowCard = memo(function ShowCard({
  show,
  className,
  eager = false,
  reason,
}: {
  show: TvmazeShow;
  className?: string;
  eager?: boolean;
  /** Optional recommendation explanation chip. */
  reason?: string;
}) {
  const { isSaved, addShow, removeShow } = useWatchlist();
  const saved = isSaved(show.id);
  const rating = show.rating?.average ?? null;
  const running = statusToBucket(show.status) === "running";

  return (
    <article className={cn("group relative w-full", className)}>
      <a
        href={hashHref(`/show/${show.id}`)}
        className="block focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-2xl"
        aria-label={`${show.name}${rating ? `, rated ${rating.toFixed(1)} out of 10` : ""}`}
      >
        <div className="relative overflow-hidden rounded-2xl border border-border/70 bg-card shadow-sm transition-all duration-300 group-hover:-translate-y-1 group-hover:border-primary/50 group-hover:shadow-lg group-hover:shadow-primary/10">
          <PosterImage
            src={show.image}
            alt={`${show.name} poster`}
            size="medium"
            eager={eager}
            className="aspect-[2/3] w-full object-cover"
          />

          {/* Gradient + metadata on hover (always visible on touch via :focus-within) */}
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100 group-focus-within:opacity-100" />

          <div className="absolute inset-x-0 bottom-0 translate-y-2 p-3 opacity-0 transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100 group-focus-within:translate-y-0 group-focus-within:opacity-100">
            <p className="line-clamp-3 text-xs leading-relaxed text-slate-100">
              {(show.genres ?? []).slice(0, 3).join(" · ") || "TV series"}
            </p>
          </div>

          {rating !== null && rating > 0 ? (
            <Badge
              variant="secondary"
              className="absolute left-2 top-2 gap-1 border-black/40 bg-black/60 text-[11px] font-semibold text-amber-200 backdrop-blur-sm"
            >
              <Star className="size-3 fill-amber-300 text-amber-300" aria-hidden />
              {formatRating(rating)}
            </Badge>
          ) : null}

          {running ? (
            <span
              title="Currently running"
              className="absolute right-2 top-2 size-2.5 rounded-full bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.9)]"
            />
          ) : null}
        </div>

        <div className="mt-2.5 px-0.5">
          <h3 className="truncate text-sm font-semibold text-foreground transition-colors group-hover:text-primary">
            {show.name}
          </h3>
          <p className="mt-0.5 truncate text-xs text-muted-foreground">
            {reason
              ? reason
              : `${(show.genres ?? [])[0] ?? "Series"}${show.premiered ? ` · ${show.premiered.slice(0, 4)}` : ""}`}
          </p>
        </div>
      </a>

      <Button
        type="button"
        size="icon"
        variant="secondary"
        aria-label={saved ? `Remove ${show.name} from watchlist` : `Add ${show.name} to watchlist`}
        title={saved ? "Remove from watchlist" : "Add to watchlist"}
        onClick={(e) => {
          e.preventDefault();
          if (saved) removeShow(show.id);
          else addShow(show, "want" as WatchStatus);
        }}
        className={cn(
          "absolute right-2 top-2 size-9 rounded-xl border border-black/30 opacity-0 backdrop-blur-sm transition-all duration-200 focus-visible:opacity-100 group-hover:opacity-100",
          saved
            ? "bg-primary text-primary-foreground hover:bg-primary/90"
            : "bg-black/55 text-white hover:bg-black/75",
        )}
      >
        {saved ? <Check className="size-4" aria-hidden /> : <Plus className="size-4" aria-hidden />}
      </Button>
    </article>
  );
});
