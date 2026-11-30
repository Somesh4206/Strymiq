"use client";

/**
 * Custom React Flow node for a universe character — a compact circular
 * chip. Selecting a character reveals its appearance edges on the canvas.
 */

import { memo } from "react";
import { Handle, Position, type NodeProps, type Node } from "@xyflow/react";
import { cn } from "@/lib/utils";
import { accentGradient } from "@/lib/universe/types";
import type { UniverseNodeData } from "@/lib/universe/graph-builder";

const RING_COLORS: Record<string, string> = {
  violet: "ring-violet-500",
  emerald: "ring-emerald-500",
  amber: "ring-amber-500",
  rose: "ring-rose-500",
  teal: "ring-teal-500",
  slate: "ring-slate-400",
};

function CharacterNodeInner({ data }: NodeProps<Node<UniverseNodeData>>) {
  const character = data.character;
  if (!character) return null;

  const initials = character.name
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0]!.toUpperCase())
    .join("");

  return (
    <div
      className={cn(
        "group flex w-[104px] cursor-pointer flex-col items-center gap-1 select-none",
        data.dimmed && "opacity-40",
      )}
    >
      <Handle type="source" position={Position.Left} className="!size-1.5 !border-0 !bg-transparent" />
      <div
        className={cn(
          "relative flex size-14 items-center justify-center rounded-full bg-gradient-to-br text-base font-black text-white/95 shadow-md ring-2 transition-all",
          accentGradient(character.colorKey),
          RING_COLORS[character.colorKey] ?? "ring-violet-500",
          data.selected
            ? "scale-110 ring-primary ring-offset-2 ring-offset-background"
            : "group-hover:scale-105",
        )}
      >
        {initials}
        <span className="absolute -bottom-1 -right-1 rounded-full bg-card px-1.5 py-px text-[9px] font-bold text-muted-foreground shadow-sm">
          {character.appearances.length}
        </span>
      </div>
      <p
        className={cn(
          "max-w-full truncate text-center text-[11px] font-medium leading-tight",
          data.selected ? "text-primary" : "text-foreground/90",
        )}
        title={character.name}
      >
        {character.name}
      </p>
    </div>
  );
}

export const CharacterNode = memo(CharacterNodeInner);
