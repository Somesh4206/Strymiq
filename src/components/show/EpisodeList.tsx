"use client";

import { useCallback, useMemo, useState } from "react";
import { CalendarDays, ChevronRight, Clock, Play, PlayCircle, RotateCcw } from "lucide-react";
import { toast } from "sonner";
import { EpisodePlayerDialog } from "@/components/player/EpisodePlayerDialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useWatchlist } from "@/context/WatchlistContext";
import type { TvmazeEpisode, TvmazeShow } from "@/lib/types";
import { episodeLabel, formatDate, formatRuntime } from "@/utils/format";
import { sanitizeSummary, excerpt } from "@/utils/sanitize";
import { cn } from "@/lib/utils";

/**
 * Season selector + episode list grouped by season, with air dates,
 * runtimes, thumbnails, expandable summaries, an unaired "next" marker,
 * one-tap "watched up to here" progress updates — and Jellyfin-backed
 * playback: the play button resolves the episode against the connected
 * library and opens the full-screen player (or a clean "not in library"
 * state).
 */
export function EpisodeList({
  show,
}: {
  show: TvmazeShow;
}) {
  const { entryOf, addShow, updateEntry } = useWatchlist();
  const showId = show.id;
  const entry = entryOf(showId);
  const episodes = show._embedded?.episodes;

  const seasons = useMemo(() => {
    const map = new Map<number, TvmazeEpisode[]>();
    for (const ep of episodes ?? []) {
      const list = map.get(ep.season) ?? [];
      list.push(ep);
      map.set(ep.season, list);
    }
    for (const [, list] of map) {
      list.sort((a, b) => (a.number ?? 0) - (b.number ?? 0));
    }
    return [...map.entries()].sort((a, b) => a[0] - b[0]);
  }, [episodes]);

  const [season, setSeason] = useState<number | null>(null);
  // Default view: the tracked season, else the first regular season (TVMaze
  // season 0 = specials and shouldn't be the landing view).
  const fallbackSeason = seasons.find(([s]) => s >= 1)?.[0] ?? seasons[0]?.[0] ?? 1;
  const activeSeason = season ?? entry?.currentSeason ?? fallbackSeason;
  const list = seasons.find(([s]) => s === activeSeason)?.[1] ?? [];

  /**
   * "Reset progress here" target: the progress point immediately *before* `ep`,
   * so `ep` becomes the next episode to watch and everything after it is
   * unwatched. TVMaze season 0 (specials) is a valid progress point.
   */
  const rewindBefore = (
    ep: TvmazeEpisode,
  ): { currentSeason: number; currentEpisode: number } => {
    if ((ep.number ?? 0) > 1) {
      return { currentSeason: ep.season, currentEpisode: (ep.number ?? 1) - 1 };
    }
    // First episode of its season: the closest lower regular season becomes
    // fully watched. With none before it, nothing is watched yet.
    let prevSeason = 0;
    let prevLast = 0;
    for (const [s, eps] of seasons) {
      if (s <= 0 || s >= ep.season) continue;
      const last = Math.max(0, ...eps.map((e) => e.number ?? 0));
      if (last > 0 && s > prevSeason) {
        prevSeason = s;
        prevLast = last;
      }
    }
    return prevSeason > 0
      ? { currentSeason: prevSeason, currentEpisode: prevLast }
      : { currentSeason: ep.season, currentEpisode: 0 };
  };

  const today = new Date().toISOString().slice(0, 10);
  // First unaired episode id in the active season (the "Next" marker).
  const nextEpisodeId = useMemo(() => {
    for (const ep of list) {
      if ((ep.airdate ?? "9999") >= today && ep.number !== null) return ep.id;
    }
    return null;
  }, [list, today]);

  /* ---------------- Jellyfin episode player ---------------- */

  const [player, setPlayer] = useState<{ open: boolean; ep: TvmazeEpisode | null }>({
    open: false,
    ep: null,
  });

  const openPlayer = useCallback((ep: TvmazeEpisode) => {
    if (ep.number === null) return;
    setPlayer({ open: true, ep });
  }, []);

  const isWatched = useCallback(
    (ep: TvmazeEpisode): boolean =>
      entry != null &&
      (ep.season < entry.currentSeason ||
        (ep.season === entry.currentSeason && (ep.number ?? 0) <= entry.currentEpisode)),
    [entry],
  );

  /** Mark everything up to and including `ep` watched (auto-adds the show). */
  const applyMarkWatched = useCallback(
    (ep: TvmazeEpisode) => {
      if (ep.number === null) return;
      setSeason(ep.season);
      if (!entry) addShow(show, "watching");
      updateEntry(showId, {
        currentSeason: ep.season,
        currentEpisode: ep.number,
        status: !entry
          ? "watching"
          : entry.status === "completed"
            ? "completed"
            : entry.status !== "watching" && entry.status !== "paused"
              ? "watching"
              : entry.status,
      });
    },
    [entry, addShow, updateEntry, showId, show],
  );

  /** Playback finished — offer to fold it into the tracker. */
  const handlePlaybackEnded = useCallback(
    (ep: TvmazeEpisode) => {
      const alreadyWatched = isWatched(ep);
      toast.success(`${episodeLabel(ep.season, ep.number)} finished`, {
        description: alreadyWatched ? undefined : "Mark it as watched in your tracker?",
        // Long-lived on purpose: the viewer is closing the player while
        // deciding whether to fold the episode into their tracker.
        duration: 8000,
        action: alreadyWatched
          ? undefined
          : {
              label: "Mark watched",
              onClick: () => applyMarkWatched(ep),
            },
      });
    },
    [isWatched, applyMarkWatched],
  );

  if (!episodes?.length) {
    return (
      <p className="rounded-2xl border border-dashed border-border bg-card/40 p-6 text-sm text-muted-foreground">
        No episode data is available for this show yet. TVMaze may still be
        collecting its schedule.
      </p>
    );
  }

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="w-48">
          <Select
            value={String(activeSeason)}
            onValueChange={(v) => setSeason(Number(v))}
          >
            <SelectTrigger aria-label="Select season" className="rounded-xl">
              <SelectValue placeholder="Season" />
            </SelectTrigger>
            <SelectContent className="max-h-72">
              {seasons.map(([s, eps]) => (
                <SelectItem key={s} value={String(s)}>
                  {s === 0 ? "Specials" : `Season ${s}`} · {eps.length} episodes
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <p className="text-sm text-muted-foreground" aria-live="polite">
          {list.length} episode{list.length === 1 ? "" : "s"}{" "}
          {activeSeason === 0 ? "in specials" : `in season ${activeSeason}`}
        </p>
      </div>

      <ol className="overflow-hidden rounded-2xl border border-border">
        {list.map((ep) => {
          const isNext = ep.id === nextEpisodeId;
          const watched =
            entry != null &&
            (ep.season < entry.currentSeason ||
              (ep.season === entry.currentSeason && (ep.number ?? 0) <= entry.currentEpisode));
          const summary = excerpt(sanitizeSummary(ep.summary), 220);

          return (
            <li
              key={ep.id}
              className={cn(
                "group border-b border-border/60 transition-colors last:border-0",
                isNext ? "bg-primary/5" : "bg-card hover:bg-accent/50",
              )}
            >
              <details className="px-3 py-3 sm:px-4">
                <summary className="flex cursor-pointer list-none items-center gap-3 sm:gap-4">
                  {ep.image?.medium ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={ep.image.medium}
                      alt=""
                      loading="lazy"
                      decoding="async"
                      className="hidden h-16 w-28 shrink-0 rounded-lg object-cover sm:block"
                    />
                  ) : (
                    <span className="hidden h-16 w-28 shrink-0 items-center justify-center rounded-lg bg-muted sm:flex" aria-hidden>
                      <PlayCircle className="size-5 text-muted-foreground/60" />
                    </span>
                  )}

                  <span className="min-w-0 flex-1">
                    <span className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-semibold text-foreground">
                        <span className="text-muted-foreground">{episodeLabel(ep.season, ep.number)}</span>
                        {" · "}
                        {ep.name || "Untitled"}
                      </span>
                      {isNext ? (
                        <Badge className="border-emerald-500/40 bg-emerald-500/15 text-[10px] font-bold uppercase tracking-wide text-emerald-300">
                          Next
                        </Badge>
                      ) : null}
                      {watched ? (
                        <Badge variant="secondary" className="text-[10px] font-bold uppercase tracking-wide">
                          Watched
                        </Badge>
                      ) : null}
                    </span>
                    <span className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
                      {ep.airdate ? (
                        <span className="inline-flex items-center gap-1">
                          <CalendarDays className="size-3" aria-hidden />
                          {formatDate(ep.airdate)}
                        </span>
                      ) : null}
                      {ep.runtime ? (
                        <span className="inline-flex items-center gap-1">
                          <Clock className="size-3" aria-hidden />
                          {formatRuntime(ep.runtime)}
                        </span>
                      ) : null}
                    </span>
                  </span>

                  {ep.number !== null ? (
                    <button
                      type="button"
                      onClick={(e) => {
                        // Keep the <details> row collapsed — this is a play
                        // action, not a row toggle.
                        e.preventDefault();
                        e.stopPropagation();
                        openPlayer(ep);
                      }}
                      aria-label={`Play ${episodeLabel(ep.season, ep.number)} — ${ep.name || "episode"}`}
                      title="Play from your Jellyfin library"
                      className="flex size-11 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-md transition-transform hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card active:scale-95"
                    >
                      <Play className="size-5 fill-current pl-0.5" aria-hidden />
                    </button>
                  ) : null}

                  <ChevronRight
                    className="size-4 shrink-0 text-muted-foreground transition-transform group-open:rotate-90"
                    aria-hidden
                  />
                </summary>

                <div className="mt-3 flex flex-col gap-3 pl-0 sm:pl-32">
                  {summary ? (
                    <p className="text-sm leading-relaxed text-muted-foreground">{summary}</p>
                  ) : (
                    <p className="text-sm italic text-muted-foreground/70">No summary for this episode.</p>
                  )}
                  <div className="flex flex-wrap items-center gap-2">
                    {ep.number !== null ? (
                      <Button
                        size="sm"
                        className="w-fit gap-1.5 rounded-lg"
                        onClick={() => openPlayer(ep)}
                      >
                        <Play className="size-3.5 fill-current" aria-hidden />
                        Play episode
                      </Button>
                    ) : null}
                    {ep.number !== null ? (
                      <Button
                        size="sm"
                        variant={watched ? "ghost" : "outline"}
                        className="w-fit gap-1.5 rounded-lg"
                        onClick={() => {
                          // Pin the view to the season being acted on so the
                          // progress-following default can't teleport the list
                          // mid-interaction.
                          setSeason(activeSeason);

                          if (entry && watched) {
                            // "Reset progress here": unwatch from this episode
                            // onward — it becomes the next episode to watch.
                            updateEntry(showId, {
                              ...rewindBefore(ep),
                              status: entry.status === "completed" ? "watching" : entry.status,
                            });
                            toast.success(
                              `Progress reset — next up ${episodeLabel(ep.season, ep.number)}`,
                            );
                            return;
                          }

                          // Rating or progress on an untracked show auto-adds it.
                          applyMarkWatched(ep);
                        }}
                      >
                        {watched ? (
                          <>
                            <RotateCcw className="size-3.5" aria-hidden />
                            Reset progress here
                          </>
                        ) : (
                          `Mark watched up to ${episodeLabel(ep.season, ep.number)}`
                        )}
                      </Button>
                    ) : null}
                  </div>
                </div>
              </details>
            </li>
          );
        })}
      </ol>

      <EpisodePlayerDialog
        open={player.open}
        onOpenChange={(open) => setPlayer((p) => ({ ...p, open }))}
        show={show}
        episode={player.ep}
        onEnded={handlePlaybackEnded}
      />
    </div>
  );
}
