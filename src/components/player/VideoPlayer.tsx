"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type HlsJs from "hls.js";
import { AlertTriangle, Loader2, Play, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PlayerControls } from "@/components/player/PlayerControls";
import { formatSeconds } from "@/utils/format";
import { cn } from "@/lib/utils";

/**
 * Strymiq's video player.
 *
 * - HLS manifests play through hls.js (dynamically imported) with a native
 *   <video> HLS fallback for Safari/iOS.
 * - Progressive URLs (MP4) play natively.
 * - Only the playback URL is passed in — it comes from Strymiq's own
 *   authorization API, never from user input.
 * - Progress is reported to the parent (throttled to 5s ticks) which decides
 *   how/when to persist it; "leave" events fire on tab hide/unload so a
 *   signed-in viewer never loses their place.
 */

export type ProgressReason = "tick" | "pause" | "end" | "leave";

export interface VideoPlayerProps {
  manifestUrl: string;
  title: string;
  posterUrl?: string | null;
  /** Resume position in seconds (seeked once after metadata loads). */
  startPosition?: number;
  onProgress?: (info: { position: number; duration: number; reason: ProgressReason }) => void;
  onEnded?: (info: { position: number; duration: number }) => void;
  onBack?: () => void;
}

const TICK_INTERVAL_MS = 5_000;
const CONTROLS_HIDE_MS = 3_000;

export function VideoPlayer({
  manifestUrl,
  title,
  posterUrl,
  startPosition = 0,
  onProgress,
  onEnded,
  onBack,
}: VideoPlayerProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const hlsRef = useRef<HlsJs | null>(null);
  const shellRef = useRef<HTMLDivElement>(null);
  const hideTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastTickRef = useRef(0);
  const appliedStartRef = useRef(false);
  const networkRetryRef = useRef(false);
  const mediaRetryRef = useRef(false);

  const [retryKey, setRetryKey] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [waiting, setWaiting] = useState(true);
  const [duration, setDuration] = useState(0);
  const [currentTime, setCurrentTime] = useState(0);
  const [buffered, setBuffered] = useState(0);
  const [muted, setMuted] = useState(false);
  const [volume, setVolume] = useState(1);
  const [fullscreen, setFullscreen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [controlsVisible, setControlsVisible] = useState(true);
  const [started, setStarted] = useState(false);

  // Latest callback refs (stable listeners without re-binding).
  const onProgressRef = useRef(onProgress);
  const onEndedRef = useRef(onEnded);
  const startPositionRef = useRef(startPosition);
  const playingRef = useRef(playing);
  playingRef.current = playing;
  onProgressRef.current = onProgress;
  onEndedRef.current = onEnded;
  startPositionRef.current = startPosition;

  /* ---------------- progress emission ---------------- */

  const emitProgress = useCallback((reason: ProgressReason, force = false) => {
    const cb = onProgressRef.current;
    const video = videoRef.current;
    if (!cb || !video) return;
    if (reason === "tick" && !force) {
      const now = Date.now();
      if (now - lastTickRef.current < TICK_INTERVAL_MS) return;
      lastTickRef.current = now;
    }
    cb({
      position: video.currentTime || 0,
      duration: Number.isFinite(video.duration) ? video.duration : 0,
      reason,
    });
  }, []);

  /* ---------------- source setup (hls.js / native) ---------------- */

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    let cancelled = false;
    let hls: HlsJs | null = null;

    setError(null);
    setPlaying(false);
    setWaiting(true);
    setCurrentTime(0);
    setBuffered(0);
    setDuration(0);
    setStarted(false);
    appliedStartRef.current = false;
    networkRetryRef.current = false;
    mediaRetryRef.current = false;
    lastTickRef.current = 0;

    const isHls = /\.m3u8(\?|$)/i.test(manifestUrl);
    const nativeHls = video.canPlayType("application/vnd.apple.mpegurl") !== "";
    const attachDirect = () => {
      video.src = manifestUrl;
      video.load();
    };

    if (isHls && !nativeHls) {
      import("hls.js")
        .then(({ default: Hls }) => {
          if (cancelled) return;
          if (!Hls.isSupported()) {
            // Last resort: let the element try the manifest directly.
            attachDirect();
            return;
          }
          hls = new Hls({
            enableWorker: true,
            maxBufferLength: 30,
            backBufferLength: 30,
          });
          hlsRef.current = hls;
          hls.attachMedia(video);
          hls.loadSource(manifestUrl);
          hls.on(Hls.Events.ERROR, (_evt, data) => {
            if (cancelled || !data.fatal) return;
            if (data.type === Hls.ErrorTypes.NETWORK_ERROR && !networkRetryRef.current) {
              networkRetryRef.current = true;
              hls?.startLoad();
              return;
            }
            if (data.type === Hls.ErrorTypes.MEDIA_ERROR && !mediaRetryRef.current) {
              mediaRetryRef.current = true;
              hls?.recoverMediaError();
              return;
            }
            setError(
              "The stream could not be loaded. Check your connection and press retry.",
            );
            setWaiting(false);
          });
        })
        .catch(() => {
          if (!cancelled) {
            setError("The video player failed to load.");
            setWaiting(false);
          }
        });
    } else {
      attachDirect();
    }

    return () => {
      cancelled = true;
      hls?.destroy();
      hlsRef.current = null;
      try {
        video.pause();
        video.removeAttribute("src");
        video.load();
      } catch {
        /* element already torn down */
      }
    };
  }, [manifestUrl, retryKey]);

  /* ---------------- video element listeners ---------------- */

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const onLoadedMetadata = () => {
      setDuration(Number.isFinite(video.duration) ? video.duration : 0);
      setWaiting(false);
      if (!appliedStartRef.current && startPositionRef.current > 0) {
        appliedStartRef.current = true;
        try {
          video.currentTime = startPositionRef.current;
          setCurrentTime(video.currentTime);
        } catch {
          /* seeking unsupported (streaming) — start from 0 */
        }
      }
    };
    const onTimeUpdate = () => {
      setCurrentTime(video.currentTime || 0);
      if (video.buffered.length > 0) {
        setBuffered(video.buffered.end(video.buffered.length - 1));
      }
      emitProgress("tick");
    };
    const onPlay = () => {
      setPlaying(true);
      setStarted(true);
    };
    const onPause = () => {
      setPlaying(false);
      emitProgress("pause", true);
    };
    const onWaiting = () => setWaiting(true);
    const onPlaying = () => setWaiting(false);
    const onCanPlay = () => setWaiting(false);
    const onEnded = () => {
      setPlaying(false);
      const position = video.currentTime || 0;
      const duration = Number.isFinite(video.duration) ? video.duration : 0;
      emitProgress("end", true);
      onEndedRef.current?.({ position: Math.max(position, duration), duration });
    };
    const onVolumeChange = () => {
      setMuted(video.muted);
      setVolume(video.volume);
    };
    const onError = () => {
      // Native <video src> path only (hls.js failures arrive via its events).
      if (video.error && video.src && !hlsRef.current) {
        setError("Playback failed — this video may use an unsupported format.");
        setWaiting(false);
      }
    };

    video.addEventListener("loadedmetadata", onLoadedMetadata);
    video.addEventListener("timeupdate", onTimeUpdate);
    video.addEventListener("play", onPlay);
    video.addEventListener("pause", onPause);
    video.addEventListener("waiting", onWaiting);
    video.addEventListener("playing", onPlaying);
    video.addEventListener("canplay", onCanPlay);
    video.addEventListener("ended", onEnded);
    video.addEventListener("volumechange", onVolumeChange);
    video.addEventListener("error", onError);
    return () => {
      video.removeEventListener("loadedmetadata", onLoadedMetadata);
      video.removeEventListener("timeupdate", onTimeUpdate);
      video.removeEventListener("play", onPlay);
      video.removeEventListener("pause", onPause);
      video.removeEventListener("waiting", onWaiting);
      video.removeEventListener("playing", onPlaying);
      video.removeEventListener("canplay", onCanPlay);
      video.removeEventListener("ended", onEnded);
      video.removeEventListener("volumechange", onVolumeChange);
      video.removeEventListener("error", onError);
    };
  }, [emitProgress]);

  /* ---------------- save position when leaving ---------------- */

  useEffect(() => {
    const onHide = () => emitProgress("leave", true);
    const onVisibility = () => {
      if (document.visibilityState === "hidden") onHide();
    };
    window.addEventListener("pagehide", onHide);
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      window.removeEventListener("pagehide", onHide);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [emitProgress]);

  /* ---------------- fullscreen tracking ---------------- */

  useEffect(() => {
    const onFsChange = () => setFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener("fullscreenchange", onFsChange);
    return () => document.removeEventListener("fullscreenchange", onFsChange);
  }, []);

  /* ---------------- auto-hiding controls ---------------- */

  const wake = useCallback(() => {
    setControlsVisible(true);
    if (hideTimerRef.current) clearTimeout(hideTimerRef.current);
    hideTimerRef.current = setTimeout(() => {
      if (playingRef.current) setControlsVisible(false);
    }, CONTROLS_HIDE_MS);
  }, []);

  useEffect(() => {
    if (!playing) {
      setControlsVisible(true);
      if (hideTimerRef.current) clearTimeout(hideTimerRef.current);
      return;
    }
    wake();
    return () => {
      if (hideTimerRef.current) clearTimeout(hideTimerRef.current);
    };
  }, [playing, wake]);

  useEffect(
    () => () => {
      if (hideTimerRef.current) clearTimeout(hideTimerRef.current);
    },
    [],
  );

  /* ---------------- transport actions ---------------- */

  const togglePlay = useCallback(() => {
    const video = videoRef.current;
    if (!video || error) return;
    if (video.paused || video.ended) {
      video
        .play()
        .then(() => setStarted(true))
        .catch(() => {
          setError("Playback was blocked by the browser. Press play again.");
        });
    } else {
      video.pause();
    }
    wake();
  }, [error, wake]);

  const seekTo = useCallback(
    (seconds: number) => {
      const video = videoRef.current;
      if (!video) return;
      const dur = Number.isFinite(video.duration) ? video.duration : 0;
      const t = Math.min(Math.max(0, seconds), dur > 0 ? dur : seconds);
      try {
        video.currentTime = t;
        setCurrentTime(t);
      } catch {
        /* seek not ready yet */
      }
    },
    [],
  );

  const skip = useCallback(
    (delta: number) => {
      const video = videoRef.current;
      if (!video) return;
      seekTo((video.currentTime || 0) + delta);
      wake();
    },
    [seekTo, wake],
  );

  const changeVolume = useCallback((v: number) => {
    const video = videoRef.current;
    if (!video) return;
    video.volume = Math.min(1, Math.max(0, v));
    if (v > 0 && video.muted) video.muted = false;
    if (v === 0) video.muted = true;
  }, []);

  const toggleMute = useCallback(() => {
    const video = videoRef.current;
    if (!video) return;
    video.muted = !video.muted;
  }, []);

  const toggleFullscreen = useCallback(() => {
    if (document.fullscreenElement) {
      void document.exitFullscreen().catch(() => {});
    } else if (shellRef.current?.requestFullscreen) {
      void shellRef.current.requestFullscreen().catch(() => {});
    }
  }, []);

  const retry = useCallback(() => {
    setRetryKey((k) => k + 1);
  }, []);

  const goBack = useCallback(() => {
    if (onBack) onBack();
    else window.history.back();
  }, [onBack]);

  /* ---------------- keyboard shortcuts (when the shell is focused) ---------------- */

  const onKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLDivElement>) => {
      if (e.target !== e.currentTarget) return; // let inner controls behave natively
      const key = e.key.toLowerCase();
      if (e.key === " " || key === "k") {
        e.preventDefault();
        togglePlay();
      } else if (key === "j" || e.key === "ArrowLeft") {
        e.preventDefault();
        skip(-10);
      } else if (key === "l" || e.key === "ArrowRight") {
        e.preventDefault();
        skip(10);
      } else if (key === "m") {
        e.preventDefault();
        toggleMute();
      } else if (key === "f") {
        e.preventDefault();
        toggleFullscreen();
      }
      wake();
    },
    [togglePlay, skip, toggleMute, toggleFullscreen, wake],
  );

  const resumeHint =
    startPosition > 0 && !playing && !error && !started
      ? `Resuming from ${formatSeconds(startPosition)}`
      : null;

  return (
    <div
      ref={shellRef}
      tabIndex={0}
      role="region"
      aria-label={`Video player — ${title}`}
      onPointerMove={wake}
      onPointerDown={wake}
      onKeyDown={onKeyDown}
      className={cn(
        "group/player relative aspect-video w-full overflow-hidden rounded-2xl bg-black focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
        !controlsVisible && playing && "cursor-none",
      )}
    >
      <video
        ref={videoRef}
        poster={posterUrl ?? undefined}
        playsInline
        preload="metadata"
        tabIndex={-1}
        aria-label={title}
        className="size-full bg-black object-contain"
      />

      {/* Buffering spinner */}
      {waiting && !error ? (
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
          <Loader2 className="size-10 animate-spin text-white/90" aria-hidden />
          <span className="sr-only" role="status">
            Buffering…
          </span>
        </div>
      ) : null}

      {/* Big center play (initial + paused state) */}
      {!playing && !waiting && !error ? (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-3">
          <button
            type="button"
            onClick={togglePlay}
            aria-label={`Play ${title}`}
            className="flex size-[72px] items-center justify-center rounded-full bg-white/95 text-black shadow-2xl transition-transform duration-200 hover:scale-105 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-white/70 active:scale-95"
          >
            <Play className="size-8 fill-current pl-1" aria-hidden />
          </button>
          {resumeHint ? (
            <p className="rounded-full bg-black/60 px-3 py-1 text-xs font-medium text-white/90 backdrop-blur-sm">
              {resumeHint}
            </p>
          ) : null}
        </div>
      ) : null}

      {/* Error overlay */}
      {error ? (
        <div
          className="absolute inset-0 z-20 flex flex-col items-center justify-center gap-4 bg-black/80 p-6 text-center"
          role="alert"
        >
          <AlertTriangle className="size-10 text-amber-400" aria-hidden />
          <p className="max-w-sm text-sm leading-relaxed text-white/90">{error}</p>
          <div className="flex flex-wrap justify-center gap-3">
            <Button
              type="button"
              onClick={retry}
              className="gap-2 rounded-xl"
              variant="secondary"
            >
              <RotateCcw className="size-4" aria-hidden />
              Retry
            </Button>
            <Button
              type="button"
              onClick={goBack}
              variant="outline"
              className="rounded-xl border-white/30 bg-transparent text-white hover:bg-white/10 hover:text-white"
            >
              Go back
            </Button>
          </div>
        </div>
      ) : null}

      {/* Control bars */}
      {!error ? (
        <PlayerControls
          visible={controlsVisible || !playing}
          title={title}
          onBack={goBack}
          playing={playing}
          waiting={waiting}
          currentTime={currentTime}
          duration={duration}
          buffered={buffered}
          muted={muted}
          volume={volume}
          fullscreen={fullscreen}
          onTogglePlay={togglePlay}
          onSeek={seekTo}
          onSkip={skip}
          onVolume={changeVolume}
          onToggleMute={toggleMute}
          onToggleFullscreen={toggleFullscreen}
        />
      ) : null}
    </div>
  );
}
