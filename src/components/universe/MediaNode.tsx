"use client";

/**
 * Custom React Flow node for a universe title (movie or series).
 * Poster when available (TVMaze-enriched series), accent-gradient
 * initials tile otherwise. Confidence rings, watched state, degree
 * styling and focus treatment are all derived from node data.
 */

import { memo } from "react";
import { Handle, Position, type NodeProps, type Node } from "@xyflow/react";
import { Film, Sparkles, Tv, Eye, EyeOff } from "lucide-react";
import { cn } from "@/lib/utils";
import { accentGradient } from "@/lib/universe/types";
import { mediaInitials, type UniverseNodeData } from "@/lib/universe/graph-builder";

function MediaNodeInner({ data }: NodeProps<Node<UniverseNodeData>>) {
  const media = data.media;
  if (!media) return null;

  const focus = data.isFocus;
  const size = focus ? "w-[210px]" : data.degree === 1 ? "w-[178px]" : "w-[150px]";
  const posterH = focus ? "h-[118px]" : data.degree === 1 ? "h-[100px]" : "h-[84px]";

  return (
    <div
      className={cn(
        "group relative select-none rounded-xl border bg-card text-left shadow-lg transition-all",
        size,
        focus
          ? "border-primary ring-2 ring-primary/50"
          : data.selected
            ? "border-primary/70 ring-2 ring-primary/40"
            : "border-border hover:border-primary/50",
        data.dimmed && "opacity-35 saturate-50",
      )}
    >
      <Handle type="target" position={Position.Left} className="!size-2 !border-0 !bg-transparent" />
      <Handle type="source" position={Position.Right} className="!size-2 !border-0 !bg-transparent" />

      {/* Poster / initials tile */}
      <div className={cn("relative w-full overflow-hidden rounded-t-xl bg-gradient-to-br", accentGradient(media.accent), posterH)}>
        {media.posterUrl ? (
          <img
            src={media.posterUrl}
            alt=""
            loading="lazy"
            className="size-full object-cover object-top"
            draggable={false}
          />
        ) : (
          <div className="flex size-full flex-col items-center justify-center gap-1">
            <span className="text-2xl font-black tracking-tight text-white/90">
              {mediaInitials(media)}
            </span>
          </div>
        )}

        {/* Kind + status badges */}
        <div className="absolute left-1.5 top-1.5 flex gap-1">
          <span
            className={cn(
              "inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wide backdrop-blur-sm",
              media.kind === "SERIES"
                ? "bg-teal-500/85 text-white"
                : "bg-amber-500/85 text-black",
            )}
          >
            {media.kind === "SERIES" ? <Tv className="size-3" aria-hidden /> : <Film className="size-3" aria-hidden />}
            {media.kind === "SERIES" ? "Series" : "Film"}
          </span>
          {media.status !== "RELEASED" ? (
            <span className="inline-flex items-center gap-1 rounded-md bg-rose-500/85 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-white backdrop-blur-sm">
              <Sparkles className="size-3" aria-hidden />
              {media.status === "UPCOMING" ? "Upcoming" : "TBA"}
            </span>
          ) : null}
        </div>

        {/* Watched chip */}
        {data.watched ? (
          <span
            className="absolute right-1.5 top-1.5 inline-flex items-center gap-1 rounded-md bg-emerald-500/90 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-white backdrop-blur-sm"
            title="Marked as watched"
          >
            <Eye className="size-3" aria-hidden />
            Seen
          </span>
        ) : null}
      </div>

      {/* Title block */}
      <div className="px-2.5 py-2">
        <p
          className={cn(
            "line-clamp-2 font-semibold leading-tight text-foreground",
            focus ? "text-sm" : "text-xs",
          )}
          title={media.title}
        >
          {media.title}
        </p>
        <p className="mt-0.5 text-[11px] text-muted-foreground">
          {media.year ?? "—"}
          {media.kind === "SERIES" && media.endYear ? `–${media.endYear}` : ""}
          {data.connectionCount > 0 ? (
            <span className="ml-1.5 inline-flex items-center gap-0.5 text-muted-foreground/80">
              <EyeOff className="hidden size-3" aria-hidden />
              <span aria-label={`${data.connectionCount} connections`}>· {data.connectionCount} links</span>
            </span>
          ) : null}
        </p>
      </div>
    </div>
  );
}

export const MediaNode = memo(MediaNodeInner);
