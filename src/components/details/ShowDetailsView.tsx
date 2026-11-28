"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { Globe, Star, Tv, Building2, Clock, CalendarDays } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { PosterImage } from "@/components/show/PosterImage";
import { WatchlistButton } from "@/components/show/WatchlistButton";
import { TrailerModal, TrailerButton } from "@/components/show/TrailerModal";
import { ShareButton } from "@/components/show/ShareButton";
import { RatingStars } from "@/components/show/RatingStars";
import { NextEpisodeBadge } from "@/components/show/NextEpisodeBadge";
import { GenreChipRow } from "@/components/show/GenreChips";
import { EpisodeList } from "@/components/show/EpisodeList";
import { CastCarousel } from "@/components/show/CastCarousel";
import { ImageGallery } from "@/components/show/ImageGallery";
import { SimilarShows } from "@/components/show/SimilarShows";
import { WhereToWatch } from "@/components/show/WhereToWatch";
import { ReviewsSection } from "@/components/social/ReviewsSection";
import { ErrorState } from "@/components/feedback/StateViews";
import { DetailsSkeleton } from "@/components/feedback/Skeletons";
import { fetchShowEmbedded } from "@/api/tvmaze";
import { useCatalogue } from "@/hooks/useCatalogue";
import { useDocumentTitle } from "@/hooks/useDocumentTitle";
import { useFetch } from "@/hooks/useFetch";
import { STORAGE_KEYS } from "@/lib/constants";
import type { TvmazeShow } from "@/lib/types";
import { useWatchlist } from "@/context/WatchlistContext";
import { formatDate, formatRuntime, formatRating, languageLabel, runYears } from "@/utils/format";
import { sanitizeSummary } from "@/utils/sanitize";
import { readStored, writeStored } from "@/utils/storage";

/** Records a visit in the "recently viewed" local list (capped at 20). */
function recordRecentlyViewed(show: TvmazeShow) {
  const stored = readStored<{ id: number; name: string; image: unknown; at: number }[]>(
    STORAGE_KEYS.recentlyViewed,
    (v) =>
      Array.isArray(v)
        ? v.filter((x) => x && typeof x.id === "number" && typeof x.name === "string")
        : null,
  ) ?? [];
  const next = [
    { id: show.id, name: show.name, image: show.image, at: Date.now() },
    ...stored.filter((r) => r.id !== show.id),
  ].slice(0, 20);
  writeStored(STORAGE_KEYS.recentlyViewed, next);
}

/** The full show page: cinematic hero, metadata, tabs, and social layer. */
export function ShowDetailsView({ showId }: { showId: number }) {
  const { data: show, loading, error, refetch } = useFetch(
    useCallback((signal: AbortSignal) => fetchShowEmbedded(showId, signal), [showId]),
    [showId],
  );
  const { entryOf, updateEntry, addShow, setSnapshot } = useWatchlist();
  const [trailerOpen, setTrailerOpen] = useState(false);
  const entry = show ? entryOf(show.id) : undefined;

  useDocumentTitle(show?.name);

  // Catalogue pool powers the "Similar Shows" tab (cached, cheap).
  const { data: pool } = useCatalogue(2);

  useEffect(() => {
    if (!show) return;
    recordRecentlyViewed(show);
    setSnapshot(show, show._embedded?.episodes?.length ?? 0);
  }, [show?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  if (loading) return <DetailsSkeleton />;

  if (error || !show) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 md:px-6">
        <ErrorState
          title={error ? "Couldn't load this show" : "Show not found"}
          description={
            error ??
            "TVMaze has no record for this ID — it may have been removed or the link is mistyped."
          }
          onRetry={refetch}
        />
      </div>
    );
  }

  const backdrop =
    show._embedded?.images?.find((i) => i.type === "background")?.resolutions.original.url ??
    show._embedded?.images?.find((i) => i.type === "banner")?.resolutions.original.url ??
    show.image?.original;
  const summary = sanitizeSummary(show.summary);
  const cast = show._embedded?.cast ?? [];
  const episodes = show._embedded?.episodes ?? [];
  const images = show._embedded?.images ?? [];

  return (
    <article className="pb-16">
      {/* Cinematic hero */}
      <div className="relative">
        <div className="relative h-64 w-full overflow-hidden md:h-96">
          <PosterImage
            src={backdrop ? { medium: backdrop, original: backdrop } : null}
            alt={`${show.name} backdrop artwork`}
            size="original"
            eager
            className="absolute inset-0 size-full object-cover"
          />
          <div className="hero-vignette absolute inset-0" aria-hidden />
        </div>

        <div className="mx-auto -mt-36 max-w-7xl px-4 pb-8 md:-mt-40 md:px-6">
          <div className="flex flex-col gap-6 md:flex-row md:items-end">
            <div className="w-40 shrink-0 md:w-56">
              <div className="overflow-hidden rounded-2xl border border-border shadow-2xl shadow-black/50 brand-glow">
                <PosterImage
                  src={show.image}
                  alt={`${show.name} poster`}
                  eager
                  className="aspect-[2/3] w-full object-cover"
                />
              </div>
            </div>

            <div className="min-w-0 flex-1">
              <h1 className="text-3xl font-black leading-tight tracking-tight text-foreground md:text-5xl">
                {show.name}
              </h1>

              <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-2 text-sm text-muted-foreground">
                {show.rating?.average ? (
                  <span className="inline-flex items-center gap-1 font-semibold text-amber-400">
                    <Star className="size-4 fill-amber-400" aria-hidden />
                    {formatRating(show.rating.average)}
                    <span className="font-normal text-muted-foreground">/10</span>
                  </span>
                ) : null}
                <span>{runYears(show)}</span>
                {show.averageRuntime ?? show.runtime ? (
                  <span className="inline-flex items-center gap-1">
                    <Clock className="size-3.5" aria-hidden />
                    {formatRuntime(show.averageRuntime ?? show.runtime)}
                  </span>
                ) : null}
                <StatusBadge status={show.status} />
                <NextEpisodeBadge episodes={episodes} />
              </div>

              <div className="mt-4">
                <GenreChipRow genres={show.genres ?? []} limit={5} />
              </div>

              <div className="mt-6 flex flex-wrap items-center gap-3">
                <TrailerButton onClick={() => setTrailerOpen(true)} />
                <WatchlistButton show={show} />
                <ShareButton title={show.name} text={`Check out ${show.name} on Strymiq`} />
              </div>

              {/* Personal rating */}
              <div className="mt-5 flex flex-wrap items-center gap-3 rounded-2xl border border-border bg-card/70 px-4 py-3 backdrop-blur-sm">
                <span className="text-sm font-medium text-foreground">Your rating:</span>
                <RatingStars
                  value={entry?.rating ?? null}
                  onChange={(value) => {
                    if (!entry) addShow(show, "want");
                    updateEntry(show.id, { rating: value });
                  }}
                  label={`Rate ${show.name}`}
                />
                {entry?.rating ? (
                  <span className="text-xs text-muted-foreground">
                    {entry.rating}/5 · saved to your watchlist
                  </span>
                ) : (
                  <span className="text-xs text-muted-foreground">Rate 1–5 stars</span>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="mx-auto max-w-7xl px-4 md:px-6">
        <Tabs defaultValue="overview" className="w-full">
          <TabsList className="h-auto w-full flex-wrap justify-start gap-1 rounded-2xl bg-card p-1.5">
            <TabsTrigger value="overview" className="rounded-xl px-4 py-2">Overview</TabsTrigger>
            <TabsTrigger value="episodes" className="rounded-xl px-4 py-2">
              Episodes
              <Badge variant="secondary" className="ml-1.5 hidden sm:inline-flex">{episodes.length}</Badge>
            </TabsTrigger>
            <TabsTrigger value="cast" className="rounded-xl px-4 py-2">
              Cast &amp; Crew
              <Badge variant="secondary" className="ml-1.5 hidden sm:inline-flex">{cast.length}</Badge>
            </TabsTrigger>
            <TabsTrigger value="images" className="rounded-xl px-4 py-2">
              Images
              <Badge variant="secondary" className="ml-1.5 hidden sm:inline-flex">{images.length}</Badge>
            </TabsTrigger>
            <TabsTrigger value="similar" className="rounded-xl px-4 py-2">Similar Shows</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="mt-6 space-y-8">
            <div className="grid gap-8 lg:grid-cols-[1fr_340px]">
              <div className="min-w-0 space-y-8">
                <section aria-labelledby="summary-heading">
                  <h2 id="summary-heading" className="mb-3 text-lg font-bold text-foreground">Synopsis</h2>
                  {summary ? (
                    <p className="whitespace-pre-line text-sm leading-relaxed text-foreground/85 md:text-base">
                      {summary}
                    </p>
                  ) : (
                    <p className="text-sm italic text-muted-foreground">
                      No synopsis available for this show yet.
                    </p>
                  )}
                </section>

                <ReviewsSection showId={show.id} showName={show.name} />
              </div>

              <aside className="space-y-6">
                <section
                  aria-labelledby="facts-heading"
                  className="rounded-2xl border border-border bg-card p-5"
                >
                  <h2 id="facts-heading" className="mb-4 text-lg font-bold text-foreground">Show facts</h2>
                  <dl className="space-y-3 text-sm">
                    <Fact icon={<Globe className="size-4" aria-hidden />} label="Language">
                      {languageLabel(show.language)}
                    </Fact>
                    <Fact icon={<Building2 className="size-4" aria-hidden />} label="Network">
                      {show.network?.name ?? show.webChannel?.name ?? "Unknown"}
                      {show.network?.country?.name ? ` (${show.network.country.name})` : ""}
                    </Fact>
                    <Fact icon={<CalendarDays className="size-4" aria-hidden />} label="Premiered">
                      {formatDate(show.premiered)}
                    </Fact>
                    {show.ended ? (
                      <Fact icon={<CalendarDays className="size-4" aria-hidden />} label="Ended">
                        {formatDate(show.ended)}
                      </Fact>
                    ) : null}
                    <Fact icon={<Clock className="size-4" aria-hidden />} label="Airs">
                      {show.schedule?.days?.length
                        ? `${show.schedule.days.join(", ")}${show.schedule.time && show.schedule.time !== "0:00" ? ` at ${show.schedule.time}` : ""}`
                        : "Unknown"}
                    </Fact>
                    <Fact icon={<Tv className="size-4" aria-hidden />} label="Type">
                      {show.type || "Scripted"}
                    </Fact>
                    <Fact icon={<Star className="size-4" aria-hidden />} label="TVMaze rating">
                      {show.rating?.average ? `${formatRating(show.rating.average)} / 10` : "Not rated"}
                    </Fact>
                  </dl>
                  {show.officialSite ? (
                    <a
                      href={show.officialSite}
                      target="_blank"
                      rel="noopener noreferrer nofollow"
                      className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:underline"
                    >
                      <Globe className="size-4" aria-hidden /> Visit official site
                    </a>
                  ) : null}
                </section>

                <WhereToWatch show={show} />
              </aside>
            </div>
          </TabsContent>

          <TabsContent value="episodes" className="mt-6">
            <EpisodeList show={show} />
          </TabsContent>

          <TabsContent value="cast" className="mt-6">
            <CastCarousel cast={cast} />
          </TabsContent>

          <TabsContent value="images" className="mt-6">
            <ImageGallery images={images} />
          </TabsContent>

          <TabsContent value="similar" className="mt-6">
            <SimilarShows show={show} pool={pool ?? []} />
          </TabsContent>
        </Tabs>
      </div>

      <TrailerModal showName={show.name} open={trailerOpen} onOpenChange={setTrailerOpen} />
    </article>
  );
}

function StatusBadge({ status }: { status: string }) {
  const value = status || "Unknown";
  const tone =
    value === "Running"
      ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-300"
      : value === "Ended" || value === "Canceled"
        ? "border-border bg-muted text-muted-foreground"
        : "border-amber-500/40 bg-amber-500/10 text-amber-300";
  return (
    <Badge variant="outline" className={tone}>
      {value}
    </Badge>
  );
}

function Fact({
  icon,
  label,
  children,
}: {
  icon: React.ReactNode;
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex items-start justify-between gap-3">
      <dt className="flex shrink-0 items-center gap-2 text-muted-foreground">
        {icon}
        <span className="sr-only sm:not-sr-only">{label}:</span>
      </dt>
      <dd className="text-right font-medium text-foreground">{children}</dd>
    </div>
  );
}

