"use client";

import { CalendarClock, Sparkles } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import type { TvmazeEpisode } from "@/lib/types";
import { daysUntil, formatDate } from "@/utils/format";
import { cn } from "@/lib/utils";

/**
 * "Next episode" indicator with a countdown for running shows.
 * Computes the first unaired episode from the embedded episode list.
 */
export function NextEpisodeBadge({
  episodes,
  className,
}: {
  episodes: TvmazeEpisode[] | undefined;
  className?: string;
}) {
  if (!episodes?.length) return null;

  const today = new Date().toISOString().slice(0, 10);
  const next = episodes
    .filter((e) => e.airdate && e.airdate >= today && e.number !== null)
    .sort((a, b) => (a.airstamp ?? a.airdate ?? "").localeCompare(b.airstamp ?? b.airdate ?? ""))[0];

  if (!next) return null;

  const days = daysUntil(next.airdate);
  const when =
    days === null
      ? "soon"
      : days === 0
        ? "tonight"
        : days === 1
          ? "tomorrow"
          : `in ${days} days`;

  return (
    <Badge
      variant="outline"
      className={cn(
        "gap-1.5 border-emerald-500/40 bg-emerald-500/10 py-1 pl-2 pr-3 text-xs font-medium text-emerald-300 dark:text-emerald-300",
        className,
      )}
    >
      <CalendarClock className="size-3.5" aria-hidden />
      Next: S{next.season}·E{next.number} {formatDate(next.airdate).toUpperCase()}
      <span className="ml-1 inline-flex items-center gap-1 text-emerald-200/80">
        <Sparkles className="size-3" aria-hidden /> {when}
      </span>
      <span className="sr-only">Airs {when}</span>
    </Badge>
  );
}
