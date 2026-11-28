"use client";

import { useEffect, useState } from "react";
import { AlertTriangle, Clapperboard, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { VideoPlayer } from "@/components/player/VideoPlayer";
import { fetchPlaybackAuthorization } from "@/api/playback";
import { ApiError } from "@/api/httpClient";
import type { PlaybackAuthorization } from "@/lib/types";

/**
 * Movie trailer dialog — plays the trailer cut of a catalogue movie through
 * Strymiq's OWN player (the same HLS pipeline as full movies), inside the
 * app. Nothing is ever delegated to an external player.
 */
export function MovieTrailerDialog({
  mediaId,
  movieTitle,
  posterUrl,
  open,
  onOpenChange,
}: {
  mediaId: string;
  movieTitle: string;
  posterUrl?: string | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const [phase, setPhase] = useState<
    | { kind: "loading" }
    | { kind: "error"; message: string }
    | { kind: "ready"; data: PlaybackAuthorization }
  >({ kind: "loading" });

  useEffect(() => {
    if (!open) return;
    const controller = new AbortController();
    setPhase({ kind: "loading" });
    fetchPlaybackAuthorization(mediaId, controller.signal, "trailer")
      .then((data) => setPhase({ kind: "ready", data }))
      .catch((err: unknown) => {
        if ((err as Error).name === "AbortError") return;
        const message =
          err instanceof ApiError && err.status === 404
            ? "No trailer has been published for this title yet."
            : "The trailer could not be loaded. Try again in a moment.";
        setPhase({ kind: "error", message });
      });
    return () => controller.abort();
  }, [open, mediaId]);

  const close = () => onOpenChange(false);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl gap-0 overflow-hidden p-0 sm:rounded-2xl">
        <DialogHeader className="sr-only">
          <DialogTitle>{`${movieTitle} — trailer`}</DialogTitle>
          <DialogDescription>Official trailer playback</DialogDescription>
        </DialogHeader>

        <div className="relative aspect-video w-full bg-black">
          {phase.kind === "loading" ? (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-3" role="status">
              <Loader2 className="size-10 animate-spin text-white/90" aria-hidden />
              <p className="text-sm text-white/80">Loading trailer…</p>
            </div>
          ) : phase.kind === "error" ? (
            <div
              className="absolute inset-0 flex flex-col items-center justify-center gap-4 bg-black/80 p-6 text-center"
              role="alert"
            >
              <AlertTriangle className="size-10 text-amber-400" aria-hidden />
              <p className="max-w-sm text-sm leading-relaxed text-white/90">{phase.message}</p>
              <Button type="button" variant="outline" onClick={close} className="rounded-xl">
                Close
              </Button>
            </div>
          ) : (
            <VideoPlayer
              key={`trailer-${mediaId}`}
              manifestUrl={phase.data.playback.manifestUrl ?? ""}
              title={`${movieTitle} — trailer`}
              posterUrl={posterUrl ?? null}
              onBack={close}
            />
          )}
        </div>

        <div className="border-t border-border bg-card px-4 py-3 text-xs text-muted-foreground">
          <p>
            Trailer playing through Strymiq&apos;s own player — everything stays inside the app.
          </p>
        </div>
      </DialogContent>
    </Dialog>
  );
}
