"use client";

import { useCallback, useEffect, useState } from "react";
import {
  AlertTriangle,
  Loader2,
  MonitorPlay,
  RotateCcw,
  Server,
  Unplug,
  X,
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { VideoPlayer } from "@/components/player/VideoPlayer";
import { matchJellyfinEpisode, type JellyfinMatchResult } from "@/api/jellyfin";
import { navigate } from "@/hooks/useHashRoute";
import type { TvmazeEpisode, TvmazeShow } from "@/lib/types";
import { episodeLabel } from "@/utils/format";

/**
 * Full-screen "Netflix-style" episode player.
 *
 * When an episode is selected, Strymiq's backend resolves it against the
 * connected Jellyfin library (show name + season + episode number). A match
 * hands the direct static stream URL to the shared custom video player; a
 * miss renders a clean "Coming soon / not in your library" state — never a
 * broken player.
 */

type Phase =
  | { kind: "matching" }
  | { kind: "ready"; result: JellyfinMatchResult }
  | { kind: "missing"; result: JellyfinMatchResult }
  | { kind: "failed"; message: string };

export interface EpisodePlayerDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  show: TvmazeShow;
  episode: TvmazeEpisode | null;
  /** Fires when playback runs to the end (parent offers "mark watched"). */
  onEnded?: (episode: TvmazeEpisode) => void;
}

export function EpisodePlayerDialog({
  open,
  onOpenChange,
  show,
  episode,
  onEnded,
}: EpisodePlayerDialogProps) {
  const [phase, setPhase] = useState<Phase>({ kind: "matching" });
  const [retryKey, setRetryKey] = useState(0);

  const label = episode ? episodeLabel(episode.season, episode.number) : "";
  const poster =
    episode?.image?.original ?? episode?.image?.medium ?? show.image?.original ?? null;

  useEffect(() => {
    if (!open || !episode || episode.number === null) return;
    const controller = new AbortController();
    setPhase({ kind: "matching" });
    matchJellyfinEpisode(
      { show: show.name, season: episode.season, episode: episode.number },
      controller.signal,
    )
      .then((result) => {
        if (controller.signal.aborted) return;
        if (result.found && result.streamUrl) setPhase({ kind: "ready", result });
        else if (result.reason === "not-configured" || result.reason === "not-found")
          setPhase({ kind: "missing", result });
        else setPhase({ kind: "failed", message: result.message ?? "The library could not be reached." });
      })
      .catch((err: unknown) => {
        if (controller.signal.aborted || (err as Error).name === "AbortError") return;
        setPhase({ kind: "failed", message: "Strymiq couldn't check your library. Try again." });
      });
    return () => controller.abort();
  }, [open, episode, show.name, retryKey]);

  const close = useCallback(() => onOpenChange(false), [onOpenChange]);
  const retry = useCallback(() => setRetryKey((k) => k + 1), []);
  const goSettings = useCallback(() => {
    close();
    navigate("/settings");
  }, [close, navigate]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        showCloseButton={false}
        aria-describedby={undefined}
        className="top-0 left-0 h-[100dvh] w-screen max-w-none translate-x-0 translate-y-0 place-items-center gap-0 overflow-y-auto rounded-none border-0 bg-black/95 p-0 sm:max-w-none"
      >
        <DialogTitle className="sr-only">
          {episode ? `${show.name} ${label} player` : "Episode player"}
        </DialogTitle>
        <DialogDescription className="sr-only">
          Full-screen video player for {show.name}
        </DialogDescription>

        {phase.kind === "matching" ? (
          <div className="flex min-h-[60vh] w-full max-w-lg flex-col items-center justify-center gap-4 px-6 py-16 text-center">
            <Loader2 className="size-10 animate-spin text-primary" aria-hidden />
            <p className="text-sm font-medium text-white/85">
              Checking your Jellyfin library for{" "}
              <span className="font-semibold text-white">
                {show.name} {label}
              </span>
              …
            </p>
          </div>
        ) : null}

        {phase.kind === "missing" ? (
          <div className="flex min-h-[60vh] w-full max-w-lg flex-col items-center justify-center gap-5 px-6 py-16 text-center">
            <div className="flex size-20 items-center justify-center rounded-3xl border border-white/15 bg-white/5">
              {phase.result.reason === "not-configured" ? (
                <Unplug className="size-9 text-primary" aria-hidden />
              ) : (
                <MonitorPlay className="size-9 text-primary" aria-hidden />
              )}
            </div>
            <div>
              <h2 className="text-xl font-black tracking-tight text-white md:text-2xl">
                {phase.result.reason === "not-configured"
                  ? "Streaming isn't connected yet"
                  : "Coming soon — not in your library"}
              </h2>
              <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-white/70">
                {phase.result.reason === "not-configured"
                  ? "Link your Jellyfin server in Settings and this episode can play right here."
                  : `${show.name} ${label} isn't on your Jellyfin server yet. Episodes you add there become playable instantly.`}
              </p>
            </div>
            <div className="flex flex-wrap justify-center gap-3">
              <Button onClick={goSettings} className="rounded-xl">
                Open Settings
              </Button>
              <Button
                variant="outline"
                onClick={close}
                className="rounded-xl border-white/25 bg-transparent text-white hover:bg-white/10 hover:text-white"
              >
                Back to episodes
              </Button>
            </div>
          </div>
        ) : null}

        {phase.kind === "failed" ? (
          <div
            className="flex min-h-[60vh] w-full max-w-lg flex-col items-center justify-center gap-5 px-6 py-16 text-center"
            role="alert"
          >
            <AlertTriangle className="size-10 text-amber-400" aria-hidden />
            <p className="max-w-md text-sm leading-relaxed text-white/85">{phase.message}</p>
            <div className="flex flex-wrap justify-center gap-3">
              <Button onClick={retry} className="gap-2 rounded-xl">
                <RotateCcw className="size-4" aria-hidden />
                Try again
              </Button>
              <Button
                variant="outline"
                onClick={close}
                className="rounded-xl border-white/25 bg-transparent text-white hover:bg-white/10 hover:text-white"
              >
                Close
              </Button>
            </div>
          </div>
        ) : null}

        {phase.kind === "ready" && episode ? (
          <div className="mx-auto flex w-full max-w-5xl flex-col px-2 py-4 sm:px-4 sm:py-8">
            <VideoPlayer
              manifestUrl={phase.result.streamUrl ?? ""}
              title={`${show.name} ${label}`}
              posterUrl={poster}
              onBack={close}
              onEnded={() => onEnded?.(episode)}
            />
            <div className="mt-4 flex flex-wrap items-start justify-between gap-3 px-1 sm:px-2">
              <div className="min-w-0">
                <p className="truncate text-lg font-bold text-white">
                  <span className="text-white/60">{label}</span>
                  {" · "}
                  {episode.name || phase.result.itemTitle || "Episode"}
                </p>
                <p className="mt-1 truncate text-sm text-white/60">{show.name}</p>
              </div>
              <Badge
                variant="secondary"
                className="gap-1.5 rounded-full border-emerald-500/30 bg-emerald-500/10 text-emerald-300"
              >
                <Server className="size-3.5" aria-hidden />
                Your Jellyfin library
              </Badge>
            </div>
            <button
              type="button"
              onClick={close}
              aria-label="Close player"
              className="mx-auto mt-6 inline-flex items-center gap-2 rounded-xl border border-white/20 px-4 py-2 text-sm font-medium text-white/80 transition-colors hover:bg-white/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60 sm:hidden"
            >
              <X className="size-4" aria-hidden />
              Close
            </button>
          </div>
        ) : null}
      </DialogContent>
    </Dialog>
  );
}
