"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Clapperboard, Loader2, RotateCcw, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { VideoPlayer, type ProgressReason } from "@/components/player/VideoPlayer";
import { ArchivePlayer } from "@/components/player/ArchivePlayer";
import { EmptyState } from "@/components/feedback/StateViews";
import { fetchPlaybackAuthorization, savePlaybackProgress } from "@/api/playback";
import { ApiError } from "@/api/httpClient";
import { ENDPOINTS } from "@/api/endpoints";
import { useAuth } from "@/context/AuthContext";
import { useDocumentTitle } from "@/hooks/useDocumentTitle";
import { hashHref, navigate } from "@/hooks/useHashRoute";
import type { PlaybackAuthorization } from "@/lib/types";
import { formatRuntime, formatSeconds } from "@/utils/format";

/**
 * The #/watch/movie/:id route — authorizes playback through Strymiq's own
 * backend (which resolves the provider from its database and enforces the
 * rights + asset policy), then hands the resulting URL to the player.
 * Progress is saved strictly per signed-in account; guests just watch.
 */

const SAVE_INTERVAL_MS = 15_000;
/** Positions under 15s aren't worth resuming. */
const MIN_RESUME_SECONDS = 15;

function friendlyError(err: unknown): { message: string; status: number } {
  const status = err instanceof ApiError ? err.status : 0;
  if (err instanceof ApiError && err.offline) {
    return { message: "You appear to be offline. Reconnect and try again.", status: 0 };
  }
  switch (status) {
    case 404:
      return { message: "This movie is no longer available.", status };
    case 403:
      return { message: "This title hasn't been cleared for playback.", status };
    case 409:
      return {
        message: "The video for this title is still processing — check back shortly.",
        status,
      };
    case 429:
      return { message: "Too many playback requests. Wait a moment and try again.", status };
    case 503:
      return {
        message: "Video streaming is not configured on this server yet.",
        status,
      };
    default:
      return {
        message: err instanceof Error ? err.message : "Playback could not be started.",
        status,
      };
  }
}

export function WatchMovieView({ mediaId }: { mediaId: string }) {
  const { user } = useAuth();
  const [phase, setPhase] = useState<
    | { kind: "loading" }
    | { kind: "error"; message: string; status: number }
    | { kind: "ready"; data: PlaybackAuthorization }
  >({ kind: "loading" });
  const [reloadKey, setReloadKey] = useState(0);
  const [startOver, setStartOver] = useState(false);
  const lastSaveRef = useRef(0);
  const savingRef = useRef(false);

  useDocumentTitle(
    phase.kind === "ready" ? `Watch ${phase.data.media.title}` : "Watch a movie",
  );

  useEffect(() => {
    const controller = new AbortController();
    setPhase({ kind: "loading" });
    fetchPlaybackAuthorization(mediaId, controller.signal)
      .then((data) => setPhase({ kind: "ready", data }))
      .catch((err: unknown) => {
        if ((err as Error).name === "AbortError") return;
        setPhase({ kind: "error", ...friendlyError(err) });
      });
    return () => controller.abort();
  }, [mediaId, reloadKey]);

  const resumePosition = useMemo(() => {
    if (phase.kind !== "ready" || startOver) return 0;
    // Archive embeds can't resume — only HLS (R2) playback has real positions.
    if (phase.data.playback.provider !== "R2") return 0;
    const p = phase.data.progress;
    if (!p || p.completed) return 0;
    const dur = p.durationSeconds || 0;
    if (
      p.positionSeconds >= MIN_RESUME_SECONDS &&
      (dur === 0 || p.positionSeconds < dur * 0.95)
    ) {
      return p.positionSeconds;
    }
    return 0;
  }, [phase, startOver]);

  /* ---- progress persistence (signed-in viewers only) ---- */

  const persist = useCallback(
    (position: number, duration: number, completed = false) => {
      if (!user) return;
      savePlaybackProgress({
        mediaId,
        positionSeconds: Math.max(0, Math.round(position)),
        durationSeconds: Math.max(0, Math.round(duration)),
        completed,
      }).catch(() => {
        /* transient network issues are fine — the next tick retries */
      });
    },
    [mediaId, user],
  );

  const handleProgress = useCallback(
    ({ position, duration, reason }: { position: number; duration: number; reason: ProgressReason }) => {
      if (!user) return;
      if (reason === "leave") {
        // The tab is going away — fire a keepalive request so nothing is lost.
        if (savingRef.current) return;
        savingRef.current = true;
        try {
          void fetch(ENDPOINTS.playbackProgress, {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            credentials: "same-origin",
            keepalive: true,
            body: JSON.stringify({
              mediaId,
              positionSeconds: Math.max(0, Math.round(position)),
              durationSeconds: Math.max(0, Math.round(duration)),
            }),
          });
        } catch {
          /* best effort */
        }
        return;
      }
      if (reason === "tick") {
        const now = Date.now();
        if (now - lastSaveRef.current < SAVE_INTERVAL_MS) return;
        lastSaveRef.current = now;
      }
      persist(position, duration);
    },
    [mediaId, persist, user],
  );

  const handleEnded = useCallback(
    ({ position, duration }: { position: number; duration: number }) => {
      persist(position, duration, true);
    },
    [persist],
  );

  const restart = useCallback(() => {
    setStartOver(true);
    lastSaveRef.current = 0;
    setReloadKey((k) => k + 1);
  }, []);

  /* ---- render ---- */

  if (phase.kind === "loading") {
    return (
      <div className="mx-auto max-w-5xl px-4 pb-16 pt-8 md:px-6">
        <div
          className="flex aspect-video w-full items-center justify-center rounded-2xl bg-black"
          role="status"
        >
          <div className="flex flex-col items-center gap-3 text-white/80">
            <Loader2 className="size-8 animate-spin" aria-hidden />
            <p className="text-sm">Authorizing playback…</p>
          </div>
        </div>
      </div>
    );
  }

  if (phase.kind === "error") {
    return (
      <div className="mx-auto max-w-5xl px-4 py-16 md:px-6">
        <EmptyState
          title="Can't play this movie"
          description={phase.message}
          icon={<Clapperboard className="size-6" aria-hidden />}
          action={
            <div className="flex flex-wrap justify-center gap-3">
              <Button onClick={() => setReloadKey((k) => k + 1)} className="rounded-xl">
                Try again
              </Button>
              <Button asChild variant="outline" className="rounded-xl">
                <a href={hashHref("/movies")}>Back to Movies</a>
              </Button>
            </div>
          }
        />
      </div>
    );
  }

  const { data } = phase;
  const isR2 = data.playback.provider === "R2";
  const meta = [
    data.media.releaseYear ? String(data.media.releaseYear) : null,
    data.progress?.durationSeconds && data.progress.durationSeconds > 0
      ? formatRuntime(Math.round(data.progress.durationSeconds / 60))
      : null,
  ]
    .filter(Boolean)
    .join(" · ");

  return (
    <div className="mx-auto max-w-5xl px-4 pb-16 pt-4 md:px-6 md:pt-6">
      {isR2 ? (
        /* key remounts the player when the viewer starts over */
        <VideoPlayer
          key={startOver ? "fresh" : `resume-${mediaId}-${reloadKey}`}
          manifestUrl={data.playback.manifestUrl ?? ""}
          title={data.media.title}
          posterUrl={data.media.posterUrl || null}
          startPosition={resumePosition}
          onProgress={handleProgress}
          onEnded={handleEnded}
          onBack={() => navigate(`/movie/${mediaId}`)}
        />
      ) : (
        <ArchivePlayer
          embedUrl={data.playback.embedUrl ?? ""}
          sourceUrl={data.playback.sourceUrl}
          title={data.media.title}
          mediaId={mediaId}
        />
      )}

      <div className="mt-5 flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0">
          <h1 className="text-xl font-black tracking-tight text-foreground md:text-2xl">
            {data.media.title}
          </h1>
          <div className="mt-2 flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
            {meta ? <span>{meta}</span> : null}
            <Badge
              variant="secondary"
              className="gap-1.5 rounded-full border-emerald-500/30 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
            >
              <ShieldCheck className="size-3.5" aria-hidden />
              Free &amp; legal
            </Badge>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {data.progress && !data.progress.completed && resumePosition > 0 ? (
            <>
              <span className="text-xs text-muted-foreground">
                Resuming at {formatSeconds(resumePosition)}
              </span>
              <Button
                variant="outline"
                size="sm"
                onClick={restart}
                className="gap-2 rounded-xl"
              >
                <RotateCcw className="size-4" aria-hidden />
                Start over
              </Button>
            </>
          ) : null}
        </div>
      </div>

      {!user ? (
        <p className="mt-4 rounded-xl border border-border bg-card px-4 py-3 text-sm text-muted-foreground">
          You&apos;re watching as a guest — playback works without an account.{" "}
          <a
            href={hashHref("/auth")}
            className="font-semibold text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-sm"
          >
            Sign in
          </a>{" "}
          to save your progress and resume on any device.
        </p>
      ) : null}
    </div>
  );
}
