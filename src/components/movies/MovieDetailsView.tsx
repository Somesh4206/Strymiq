"use client";

import { useCallback, useState } from "react";
import { Clapperboard, Clock, ExternalLink, Play, PlayCircle, ShieldCheck } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { MoviePoster } from "@/components/movies/MoviePoster";
import { MovieTrailerDialog } from "@/components/movies/MovieTrailerDialog";
import { EmptyState } from "@/components/feedback/StateViews";
import { MovieDetailSkeleton } from "@/components/movies/MovieDetailSkeleton";
import { fetchMovie } from "@/api/catalogue";
import { ApiError } from "@/api/httpClient";
import { useFetch } from "@/hooks/useFetch";
import { useDocumentTitle } from "@/hooks/useDocumentTitle";
import { hashHref, navigate } from "@/hooks/useHashRoute";
import type { AssetStatusDto } from "@/lib/types";
import { formatRuntime } from "@/utils/format";

const STATUS_NOTE: Record<AssetStatusDto, string> = {
  READY: "",
  PROCESSING: "The video for this title is still processing — check back soon.",
  ERROR: "This title's video failed to process and is temporarily unavailable.",
  NONE: "No video has been linked to this title yet — coming soon.",
};

/** The #/movie/:id route — full details + entry point to playback. */
export function MovieDetailsView({ movieId }: { movieId: string }) {
  const [trailerOpen, setTrailerOpen] = useState(false);
  const { data, loading, error, refetch } = useFetch(
    useCallback(
      async (signal: AbortSignal) => {
        try {
          return { data: await fetchMovie(movieId, signal), offline: false };
        } catch (err) {
          if (err instanceof ApiError && err.offline) {
            return { data: null, offline: true };
          }
          throw err;
        }
      },
      [movieId],
    ),
    [movieId],
  );
  useDocumentTitle(data?.title ? `${data.title} — Movies` : "Movie");

  if (loading) {
    return (
      <div className="mx-auto max-w-5xl px-4 pb-16 pt-8 md:px-6">
        <MovieDetailSkeleton />
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-12 md:px-6">
        <EmptyState
          title={error ? "Couldn't load this movie" : "Movie not found"}
          description={
            error ?? "This title doesn't exist, or it is no longer part of the public catalogue."
          }
          icon={<Clapperboard className="size-6" aria-hidden />}
          action={
            <div className="flex flex-wrap justify-center gap-3">
              {error ? (
                <Button onClick={refetch} className="rounded-xl">
                  Try again
                </Button>
              ) : null}
              <Button asChild variant="outline" className="rounded-xl">
                <a href={hashHref("/movies")}>Back to Movies</a>
              </Button>
            </div>
          }
        />
      </div>
    );
  }

  const meta = [
    data.releaseYear ? String(data.releaseYear) : null,
    data.durationSeconds > 0 ? formatRuntime(Math.round(data.durationSeconds / 60)) : null,
  ]
    .filter(Boolean)
    .join(" · ");

  const statusNote = STATUS_NOTE[data.assetStatus];

  return (
    <div className="pb-16">
      {/* Backdrop */}
      <div className="relative h-48 overflow-hidden border-b border-border bg-muted md:h-64">
        {data.posterUrl ? (
          <>
            {/* eslint-disable-next-line @next/next/no-img-element -- decorative blur of catalogue artwork */}
            <img
              src={data.posterUrl}
              alt=""
              aria-hidden
              className="size-full scale-110 object-cover opacity-30 blur-md"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-background via-background/70 to-background/30" />
          </>
        ) : (
          <div className="absolute inset-0 bg-gradient-to-b from-primary/10 to-background" />
        )}
      </div>

      <div className="mx-auto max-w-5xl px-4 md:px-6">
        <div className="relative -mt-24 flex flex-col gap-6 md:-mt-32 md:flex-row md:gap-8">
          <div className="mx-auto w-40 shrink-0 overflow-hidden rounded-2xl border border-border bg-card shadow-lg md:mx-0 md:w-52">
            <MoviePoster movie={data} eager className="aspect-[2/3] w-full object-cover" />
          </div>

          <div className="min-w-0 flex-1 md:pt-24">
            <h1 className="text-3xl font-black tracking-tight text-foreground md:text-4xl">
              {data.title}
            </h1>

            <div className="mt-3 flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
              {meta ? <span>{meta}</span> : null}
              <Badge
                variant="secondary"
                className="gap-1.5 rounded-full border-emerald-500/30 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
              >
                <ShieldCheck className="size-3.5" aria-hidden />
                Free &amp; legal
              </Badge>
              <Badge variant="outline" className="rounded-full font-normal">
                {data.licenseLabel}
              </Badge>
            </div>

            {data.description ? (
              <p className="mt-5 max-w-3xl text-sm leading-relaxed text-foreground/90 md:text-base">
                {data.description}
              </p>
            ) : null}

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <Button
                size="lg"
                className="h-12 gap-2 rounded-xl px-8 text-base"
                disabled={!data.playable}
                onClick={() => navigate(`/watch/movie/${data.id}`)}
              >
                <Play className="size-5 fill-current" aria-hidden />
                {data.playable ? "Play movie" : "Unavailable"}
              </Button>

              {data.trailerAvailable ? (
                <Button
                  size="lg"
                  variant="outline"
                  className="h-12 gap-2 rounded-xl px-6 text-base"
                  onClick={() => setTrailerOpen(true)}
                >
                  <PlayCircle className="size-5" aria-hidden />
                  Play trailer
                </Button>
              ) : null}

              {!data.playable ? (
                <span className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Clock className="size-4" aria-hidden />
                  {statusNote}
                </span>
              ) : null}
            </div>

            <div className="mt-7 flex flex-col gap-2 text-xs text-muted-foreground sm:flex-row sm:items-center sm:gap-4">
              <a
                href={data.rightsEvidenceUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 font-medium text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-sm"
              >
                <ExternalLink className="size-3.5" aria-hidden />
                Rights record — {data.licenseLabel}
              </a>
              <span className="hidden sm:inline" aria-hidden>
                ·
              </span>
              <span>Watch free — no account needed. Sign in to resume on any device.</span>
            </div>
          </div>
        </div>
      </div>

      {data.trailerAvailable ? (
        <MovieTrailerDialog
          mediaId={data.id}
          movieTitle={data.title}
          posterUrl={data.posterUrl}
          open={trailerOpen}
          onOpenChange={setTrailerOpen}
        />
      ) : null}
    </div>
  );
}
