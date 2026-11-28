"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { Info, PlayCircle, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PosterImage } from "@/components/show/PosterImage";
import { WatchlistButton } from "@/components/show/WatchlistButton";
import { TrailerButton, TrailerModal } from "@/components/show/TrailerModal";
import { GenreChipRow } from "@/components/show/GenreChips";
import { NextEpisodeBadge } from "@/components/show/NextEpisodeBadge";
import { hashHref, navigate } from "@/hooks/useHashRoute";
import type { TvmazeShow } from "@/lib/types";
import { formatRating, runYears, formatDate } from "@/utils/format";
import { excerpt, sanitizeSummary } from "@/utils/sanitize";
import { cn } from "@/lib/utils";

/**
 * Cinematic home hero. Rotates through featured shows with a crossfade,
 * using TVMaze banners/backgrounds when available (posters as fallback
 * with heavy gradient treatment). Auto-advance pauses on hover and honors
 * prefers-reduced-motion.
 */
export function HeroBanner({
  features,
}: {
  features: { show: TvmazeShow; backdrop?: string | null }[];
}) {
  const [index, setIndex] = useState(0);
  const [trailerOpen, setTrailerOpen] = useState(false);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused || features.length <= 1) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = setInterval(() => setIndex((i) => (i + 1) % features.length), 9000);
    return () => clearInterval(id);
  }, [paused, features.length]);

  const current = features[index]?.show;
  const backdrop = features[index]?.backdrop ?? current?.image?.original ?? null;
  const summary = useMemo(
    () => excerpt(sanitizeSummary(current?.summary), 240),
    [current?.summary],
  );

  const open = useCallback(() => setTrailerOpen(true), []);
  const go = useCallback((id: number) => navigate(`/show/${id}`), []);

  if (!current) return null;

  return (
    <section
      aria-label="Featured shows"
      aria-live="polite"
      className="relative isolate"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <div className="relative h-[30rem] w-full overflow-hidden md:h-[34rem]">
        {backdrop ? (
          <PosterImage
            src={{ medium: backdrop, original: backdrop }}
            alt={`${current.name} hero artwork`}
            size="original"
            eager
            className="absolute inset-0 size-full scale-105 object-cover"
          />
        ) : (
          <div className="absolute inset-0 bg-gradient-to-br from-violet-900/40 via-card to-background" />
        )}

        <div className="hero-vignette absolute inset-0" aria-hidden />
        <div
          className="absolute inset-0 bg-gradient-to-t from-background via-background/60 to-transparent md:via-transparent"
          aria-hidden
        />

        {/* Slide dots */}
        {features.length > 1 ? (
          <div className="absolute bottom-28 right-4 z-10 flex gap-1.5 md:bottom-32 md:right-8">
            {features.map((f, i) => (
              <button
                key={f.show.id}
                type="button"
                aria-label={`Show featured: ${f.show.name}`}
                aria-current={i === index}
                onClick={() => setIndex(i)}
                className={cn(
                  "h-1.5 rounded-full transition-all",
                  i === index ? "w-6 bg-primary" : "w-2.5 bg-white/30 hover:bg-white/60",
                )}
              />
            ))}
          </div>
        ) : null}

        <div className="absolute inset-x-0 bottom-0">
          <div className="mx-auto max-w-7xl px-4 pb-16 pt-24 md:px-6 md:pb-20">
            <div className="max-w-2xl" key={current.id}>
              <p className="mb-3 text-xs font-bold uppercase tracking-[0.2em] text-primary">
                Featured today
              </p>
              <h1 className="text-balance text-3xl font-black leading-tight tracking-tight text-foreground drop-shadow-[0_2px_8px_rgba(0,0,0,0.8)] md:text-5xl">
                {current.name}
              </h1>

              <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-2 text-sm text-slate-200/90">
                {current.rating?.average ? (
                  <span className="inline-flex items-center gap-1 font-semibold text-amber-300">
                    <Star className="size-4 fill-amber-300" aria-hidden />
                    {formatRating(current.rating.average)}
                  </span>
                ) : null}
                <span>{runYears(current)}</span>
                {current.network?.name ? <span>{current.network.name}</span> : null}
                {current.averageRuntime ? <span>{current.averageRuntime}m episodes</span> : null}
                {current.language ? <span className="hidden sm:inline">{current.language}</span> : null}
                {current.premiered ? <span className="sr-only">Premiered {formatDate(current.premiered)}</span> : null}
              </div>

              <div className="mt-4">
                <GenreChipRow genres={current.genres ?? []} limit={4} />
              </div>

              {summary ? (
                <p className="mt-4 max-w-xl text-sm leading-relaxed text-slate-100/90 drop-shadow-[0_1px_4px_rgba(0,0,0,0.7)] md:text-base line-clamp-3">
                  {summary}
                </p>
              ) : (
                <p className="mt-4 max-w-xl text-sm italic text-slate-100/70">
                  No summary available for this show yet.
                </p>
              )}

              <div className="mt-6 flex flex-wrap items-center gap-3">
                <TrailerButton onClick={open} />
                <WatchlistButton show={current} />
                <Button
                  variant="ghost"
                  size="lg"
                  className="gap-2 rounded-xl text-foreground hover:bg-white/10 hover:text-foreground"
                  onClick={() => go(current.id)}
                >
                  <Info className="size-5" aria-hidden />
                  View Details
                </Button>
              </div>

              <div className="mt-4 hidden md:block">
                <NextEpisodeBadge episodes={current._embedded?.episodes} />
              </div>
            </div>
          </div>
        </div>
      </div>

      <TrailerModal
        showName={current.name}
        open={trailerOpen}
        onOpenChange={setTrailerOpen}
      />
    </section>
  );
}
