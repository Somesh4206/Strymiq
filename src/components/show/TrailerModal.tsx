"use client";

import { useEffect, useRef, useState } from "react";
import { AlertTriangle, Clapperboard, Loader2, PlayCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { resolveShowTrailer } from "@/api/playback";
import { TVMAZE_API_HOME } from "@/lib/constants";

/**
 * Trailer modal — plays a show's trailer INSIDE this dialog. The video id is
 * resolved server-side (Strymiq's /api/trailer/resolve) and played through
 * the privacy-enhanced embed player embedded here. The viewer is never
 * redirected anywhere: if a trailer can't be resolved, an in-platform notice
 * is shown instead. No episodes are ever embedded.
 */
export function TrailerModal({
  showName,
  open,
  onOpenChange,
}: {
  showName: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const [phase, setPhase] = useState<"loading" | "ready" | "error">("loading");
  const [videoId, setVideoId] = useState<string | null>(null);
  const [videoTitle, setVideoTitle] = useState<string>("");

  // Resolve a trailer id every time the modal opens for a (new) show.
  useEffect(() => {
    if (!open) return;
    const controller = new AbortController();
    setPhase("loading");
    setVideoId(null);
    setVideoTitle("");
    resolveShowTrailer(showName, controller.signal)
      .then((res) => {
        setVideoId(res.videoId);
        setVideoTitle(res.title);
        setPhase("ready");
      })
      .catch((err: unknown) => {
        if ((err as Error).name === "AbortError") return;
        setPhase("error");
      });
    return () => controller.abort();
  }, [open, showName]);

  // (Re)load the embed once an id is available; unload on close so a failed
  // player never leaves a stale black box behind.
  useEffect(() => {
    if (!open) return;
    const iframe = iframeRef.current;
    if (iframe && videoId) iframe.src = embedUrl(videoId);
    return () => {
      if (iframe) iframe.src = "";
    };
  }, [open, videoId]);

  const tryAgain = () => {
    const controller = new AbortController();
    setPhase("loading");
    resolveShowTrailer(showName, controller.signal)
      .then((res) => {
        setVideoId(res.videoId);
        setVideoTitle(res.title);
        setPhase("ready");
      })
      .catch(() => setPhase("error"));
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl gap-0 overflow-hidden p-0 sm:rounded-2xl">
        <DialogHeader className="sr-only">
          <DialogTitle>{`${showName} — trailer`}</DialogTitle>
          <DialogDescription>Official trailer playback</DialogDescription>
        </DialogHeader>

        <div className="relative aspect-video w-full bg-black">
          {phase === "ready" && videoId ? (
            <iframe
              ref={iframeRef}
              title={`${showName} trailer`}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
              loading="lazy"
              className="absolute inset-0 size-full"
            />
          ) : (
            <div
              className="absolute inset-0 flex flex-col items-center justify-center gap-4 px-6 text-center"
              role={phase === "error" ? "alert" : "status"}
            >
              {phase === "loading" ? (
                <>
                  <Loader2 className="size-10 animate-spin text-white/90" aria-hidden />
                  <p className="text-sm text-white/80">Finding the trailer…</p>
                </>
              ) : (
                <>
                  <AlertTriangle className="size-10 text-amber-400" aria-hidden />
                  <p className="max-w-sm text-sm leading-relaxed text-white/90">
                    No trailer could be found for “{showName}” right now.
                  </p>
                  <Button
                    type="button"
                    size="sm"
                    onClick={tryAgain}
                    className="gap-2 rounded-xl"
                  >
                    <Clapperboard className="size-4" aria-hidden />
                    Try again
                  </Button>
                </>
              )}
            </div>
          )}
        </div>

        <div className="flex flex-col gap-1 border-t border-border bg-card px-4 py-3 text-xs text-muted-foreground">
          {phase === "ready" && videoTitle ? (
            <p className="truncate font-medium text-foreground" title={videoTitle}>
              {videoTitle}
            </p>
          ) : null}
          <p>
            Trailers play inside Strymiq — nothing opens outside the app. Strymiq never hosts
            or embeds full episodes —{" "}
            <a
              href={TVMAZE_API_HOME}
              target="_blank"
              rel="noopener noreferrer nofollow"
              className="underline underline-offset-2 hover:text-foreground"
            >
              metadata by TVMaze
            </a>
            .
          </p>
        </div>
      </DialogContent>
    </Dialog>
  );
}

function embedUrl(videoId: string): string {
  const params = new URLSearchParams({
    autoplay: "1",
    rel: "0",
    modestbranding: "1",
    playsinline: "1",
  });
  return `https://www.youtube-nocookie.com/embed/${encodeURIComponent(videoId)}?${params}`;
}

/** Small trigger button used in heroes. */
export function TrailerButton({ onClick, className }: { onClick: () => void; className?: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={className ?? "inline-flex items-center gap-2 rounded-xl bg-white px-6 py-3 text-sm font-semibold text-black transition hover:bg-white/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"}
    >
      <PlayCircle className="size-5" aria-hidden />
      Watch Trailer
    </button>
  );
}
