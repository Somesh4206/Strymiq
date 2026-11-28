"use client";

import { memo, useState } from "react";
import {
  ChevronLeft,
  Maximize,
  Minimize,
  Pause,
  Play,
  SkipBack,
  SkipForward,
  Volume1,
  Volume2,
  VolumeX,
} from "lucide-react";
import { formatSeconds } from "@/utils/format";
import { cn } from "@/lib/utils";

/**
 * Presentational control bar for the VideoPlayer: top (back + title) and
 * bottom (seek, transport, volume, fullscreen). Pure — all state lives in
 * VideoPlayer. Buttons keep ≥44px touch targets.
 */
export const PlayerControls = memo(function PlayerControls({
  visible,
  title,
  onBack,
  playing,
  waiting,
  currentTime,
  duration,
  buffered,
  muted,
  volume,
  fullscreen,
  onTogglePlay,
  onSeek,
  onSkip,
  onVolume,
  onToggleMute,
  onToggleFullscreen,
}: {
  visible: boolean;
  title: string;
  onBack: () => void;
  playing: boolean;
  waiting: boolean;
  currentTime: number;
  duration: number;
  buffered: number;
  muted: boolean;
  volume: number;
  fullscreen: boolean;
  onTogglePlay: () => void;
  onSeek: (seconds: number) => void;
  onSkip: (deltaSeconds: number) => void;
  onVolume: (v: number) => void;
  onToggleMute: () => void;
  onToggleFullscreen: () => void;
}) {
  const [scrubValue, setScrubValue] = useState<number | null>(null);
  const shown = scrubValue ?? currentTime;

  const dur = Number.isFinite(duration) && duration > 0 ? duration : 0;
  const pct = dur > 0 ? Math.min(100, Math.max(0, (shown / dur) * 100)) : 0;
  const bufPct = dur > 0 ? Math.min(100, Math.max(0, (buffered / dur) * 100)) : 0;

  const VolumeIcon = muted || volume === 0 ? VolumeX : volume < 0.5 ? Volume1 : Volume2;

  const commitScrub = () => {
    if (scrubValue !== null) {
      onSeek(Math.min(dur, Math.max(0, scrubValue)));
      setScrubValue(null);
    }
  };

  return (
    <div
      className={cn(
        "pointer-events-none absolute inset-0 z-10 select-none transition-opacity duration-300",
        visible ? "opacity-100" : "opacity-0",
      )}
      data-visible={visible ? "true" : "false"}
    >
      {/* Top bar: back + title */}
      <div className="pointer-events-auto absolute inset-x-0 top-0 flex items-center gap-2 bg-gradient-to-b from-black/80 via-black/40 to-transparent p-3 pb-10 md:p-4">
        <button
          type="button"
          onClick={onBack}
          aria-label="Go back"
          className="flex size-11 shrink-0 items-center justify-center rounded-full text-white/90 transition hover:bg-white/15 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80"
        >
          <ChevronLeft className="size-6" aria-hidden />
        </button>
        <p className="min-w-0 truncate text-sm font-semibold text-white/95 md:text-base">
          {title}
        </p>
      </div>

      {/* Bottom bar: seek + transport */}
      <div className="pointer-events-auto absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/50 to-transparent p-3 pt-10 md:px-5 md:pb-4">
        {/* Seek */}
        <div className="relative flex h-6 items-center">
          <div className="absolute inset-x-0 h-1.5 overflow-hidden rounded-full bg-white/25">
            <div
              className="absolute inset-y-0 left-0 bg-white/35"
              style={{ width: `${bufPct}%` }}
              aria-hidden
            />
            <div
              className="absolute inset-y-0 left-0 bg-primary"
              style={{ width: `${pct}%` }}
              aria-hidden
            />
          </div>
          <input
            type="range"
            min={0}
            max={dur || 0}
            step={0.1}
            value={shown}
            disabled={dur <= 0}
            aria-label="Seek video"
            aria-valuetext={`${formatSeconds(shown)} of ${formatSeconds(dur)}`}
            onChange={(e) => setScrubValue(Number(e.target.value))}
            onPointerUp={commitScrub}
            onKeyUp={commitScrub}
            onBlur={commitScrub}
            className="absolute inset-0 h-full w-full cursor-pointer appearance-none bg-transparent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70 focus-visible:ring-offset-0 disabled:cursor-default [&::-webkit-slider-thumb]:size-4 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-white [&::-webkit-slider-thumb]:shadow [&::-webkit-slider-thumb]:transition-transform [&::-webkit-slider-thumb]:hover:scale-110 [&::-moz-range-thumb]:size-4 [&::-moz-range-thumb]:appearance-none [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-0 [&::-moz-range-thumb]:bg-white"
          />
        </div>

        {/* Time + transport row */}
        <div className="mt-1.5 flex items-center gap-1 md:gap-2">
          <button
            type="button"
            onClick={onTogglePlay}
            aria-label={playing ? "Pause" : "Play"}
            className="flex size-11 items-center justify-center rounded-full text-white transition hover:bg-white/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80"
          >
            {playing ? (
              <Pause className="size-6 fill-current" aria-hidden />
            ) : (
              <Play className="size-6 fill-current" aria-hidden />
            )}
          </button>

          <button
            type="button"
            onClick={() => onSkip(-10)}
            aria-label="Back 10 seconds"
            className="flex size-11 items-center justify-center rounded-full text-white/90 transition hover:bg-white/15 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80"
          >
            <SkipBack className="size-5" aria-hidden />
          </button>
          <button
            type="button"
            onClick={() => onSkip(10)}
            aria-label="Forward 10 seconds"
            className="flex size-11 items-center justify-center rounded-full text-white/90 transition hover:bg-white/15 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80"
          >
            <SkipForward className="size-5" aria-hidden />
          </button>

          <p
            className="ml-1 shrink-0 font-mono text-xs tabular-nums text-white/90 md:text-sm"
            aria-live="off"
          >
            {formatSeconds(shown)} <span className="text-white/50">/ {formatSeconds(dur)}</span>
          </p>

          <div className="ml-auto flex items-center gap-1 md:gap-2">
            <div className="hidden items-center gap-1.5 sm:flex">
              <button
                type="button"
                onClick={onToggleMute}
                aria-label={muted ? "Unmute" : "Mute"}
                className="flex size-11 items-center justify-center rounded-full text-white/90 transition hover:bg-white/15 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80"
              >
                <VolumeIcon className="size-5" aria-hidden />
              </button>
              <input
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={muted ? 0 : volume}
                aria-label="Volume"
                onChange={(e) => onVolume(Number(e.target.value))}
                className="h-1.5 w-20 cursor-pointer appearance-none rounded-full bg-white/30 accent-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70 [&::-webkit-slider-thumb]:size-3.5 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-white [&::-moz-range-thumb]:size-3.5 [&::-moz-range-thumb]:appearance-none [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-0 [&::-moz-range-thumb]:bg-white"
              />
            </div>

            <button
              type="button"
              onClick={onToggleFullscreen}
              aria-label={fullscreen ? "Exit fullscreen" : "Enter fullscreen"}
              className="flex size-11 items-center justify-center rounded-full text-white/90 transition hover:bg-white/15 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80"
            >
              {fullscreen ? (
                <Minimize className="size-5" aria-hidden />
              ) : (
                <Maximize className="size-5" aria-hidden />
              )}
            </button>
          </div>
        </div>

        {/* Buffering hint inside controls */}
        {waiting ? (
          <p className="sr-only" role="status">
            Buffering…
          </p>
        ) : null}
      </div>
    </div>
  );
});
