"use client";

/**
 * Watch Roadmap — the practical viewing sequence for the selected focus
 * title. Curated entries (or connection-derived ones) grouped by
 * priority: Essential / Recommended / Optional. Each row carries the
 * reason, watched toggle and a deep link into Strymiq where available.
 * A progress bar tracks "My Universe Progress".
 */

import { useMemo } from "react";
import {
  ArrowDown,
  CheckCircle2,
  Circle,
  Film,
  Flag,
  Tv,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { cn } from "@/lib/utils";
import { hashHref } from "@/hooks/useHashRoute";
import {
  PRIORITY_META,
  type RoadmapEntryDTO,
  type RoadmapPriority,
} from "@/lib/universe/types";

interface WatchRoadmapProps {
  roadmap: RoadmapEntryDTO[];
  focusTitle: string;
  watched: Set<string>;
  onToggleWatched: (slug: string) => void;
}

const GROUPS: Array<{ key: RoadmapPriority | "DESTINATION"; heading: string }> = [
  { key: "ESSENTIAL", heading: "Essential" },
  { key: "RECOMMENDED", heading: "Recommended" },
  { key: "OPTIONAL", heading: "Optional" },
  { key: "DESTINATION", heading: "Your destination" },
];

export function WatchRoadmap({ roadmap, focusTitle, watched, onToggleWatched }: WatchRoadmapProps) {
  const grouped = useMemo(() => {
    const map = new Map<string, RoadmapEntryDTO[]>();
    const focusEntry = roadmap.find(
      (e) => e.reason.startsWith("The destination title"),
    );
    const rest = roadmap.filter((e) => e !== focusEntry);
    for (const e of rest) {
      if (!map.has(e.priority)) map.set(e.priority, []);
      map.get(e.priority)!.push(e);
    }
    for (const list of map.values()) list.sort((a, b) => a.order - b.order);
    return { map, focusEntry };
  }, [roadmap]);

  const total = roadmap.length;
  const seen = roadmap.filter((e) => watched.has(e.media.slug)).length;
  const pct = total > 0 ? Math.round((seen / total) * 100) : 0;

  return (
    <div className="mx-auto max-w-4xl px-4 py-6 md:px-6">
      {/* Progress header */}
      <div className="rounded-2xl border border-border bg-card p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-bold text-foreground">
              Road to <span className="text-primary">{focusTitle}</span>
            </h2>
            <p className="text-sm text-muted-foreground">
              My universe progress — {seen} of {total} titles watched
            </p>
          </div>
          <span className="text-2xl font-black text-primary">{pct}%</span>
        </div>
        <Progress
          value={pct}
          aria-label={`${pct}% of the roadmap watched`}
          className="mt-3 h-2.5 [&>div]:bg-gradient-to-r [&>div]:from-primary [&>div]:to-fuchsia-500"
        />
      </div>

      {/* Priority groups */}
      <div className="mt-5 space-y-6">
        {GROUPS.map((group) => {
          const entries =
            group.key === "DESTINATION"
              ? grouped.focusEntry
                ? [grouped.focusEntry]
                : []
              : grouped.map.get(group.key) ?? [];
          if (entries.length === 0) return null;

          const meta = group.key === "DESTINATION" ? null : PRIORITY_META[group.key];

          return (
            <section key={group.key} aria-labelledby={`roadmap-${group.key}`}>
              <div className="flex items-center gap-2">
                {group.key === "DESTINATION" ? (
                  <Flag className="size-4 text-primary" aria-hidden />
                ) : (
                  <span className={cn("size-2 rounded-full", meta!.dotClass)} aria-hidden />
                )}
                <h3 id={`roadmap-${group.key}`} className="text-sm font-bold text-foreground">
                  {group.key === "DESTINATION" ? group.heading : meta!.label}
                </h3>
                <span className="rounded-md bg-muted px-1.5 py-0.5 text-[11px] font-semibold text-muted-foreground">
                  {entries.length}
                </span>
                {meta ? (
                  <span className="hidden text-xs text-muted-foreground sm:inline">
                    — {meta.description}
                  </span>
                ) : null}
              </div>

              <ol className="mt-2 space-y-2">
                {entries.map((entry, idx) => {
                  const isDone = watched.has(entry.media.slug);
                  const isFocus = entry === grouped.focusEntry;
                  return (
                    <li key={entry.media.slug}>
                      <div
                        className={cn(
                          "flex items-start gap-3 rounded-xl border p-3 transition-colors",
                          isFocus
                            ? "border-primary/50 bg-gradient-to-br from-primary/15 via-card to-card"
                            : isDone
                              ? "border-emerald-500/30 bg-emerald-500/5"
                              : "border-border bg-card hover:border-primary/30",
                        )}
                      >
                        <div className="flex shrink-0 flex-col items-center gap-1 pt-0.5">
                          <button
                            type="button"
                            aria-label={isDone ? `Mark ${entry.media.title} as unwatched` : `Mark ${entry.media.title} as watched`}
                            aria-pressed={isDone}
                            onClick={() => onToggleWatched(entry.media.slug)}
                            className={cn(
                              "transition-colors",
                              isDone ? "text-emerald-500 hover:text-emerald-400" : "text-muted-foreground hover:text-primary",
                            )}
                          >
                            {isDone ? (
                              <CheckCircle2 className="size-5.5" aria-hidden />
                            ) : (
                              <Circle className="size-5.5" aria-hidden />
                            )}
                          </button>
                          {idx < entries.length - 1 ? (
                            <ArrowDown className="size-3.5 text-muted-foreground/50" aria-hidden />
                          ) : null}
                        </div>

                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                            <p className="text-sm font-bold text-foreground">{entry.media.title}</p>
                            <Badge
                              variant="outline"
                              className="h-4.5 gap-1 border-transparent px-1.5 text-[10px] font-bold text-white"
                              style={{
                                backgroundColor:
                                  entry.media.kind === "SERIES" ? "#0D9488" : "#D97706",
                              }}
                            >
                              {entry.media.kind === "SERIES" ? (
                                <Tv className="size-2.5" aria-hidden />
                              ) : (
                                <Film className="size-2.5" aria-hidden />
                              )}
                              {entry.media.kind === "SERIES" ? "Series" : "Film"}
                            </Badge>
                            {entry.media.status !== "RELEASED" ? (
                              <Badge variant="outline" className="h-4.5 border-rose-500/40 bg-rose-500/10 px-1.5 text-[10px] font-bold text-rose-600 dark:text-rose-400">
                                {entry.media.status === "UPCOMING" ? "Upcoming" : "In development"}
                              </Badge>
                            ) : null}
                            <span className="text-xs text-muted-foreground">
                              {entry.media.year ?? ""}
                            </span>
                          </div>
                          <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                            {entry.reason}
                          </p>
                          <div className="mt-1.5 flex items-center gap-2">
                            {entry.media.tvmazeShowId ? (
                              <Button asChild size="sm" variant="ghost" className="h-7 gap-1 rounded-lg px-2 text-xs text-primary hover:bg-primary/10">
                                <a href={hashHref(`/show/${entry.media.tvmazeShowId}`)}>
                                  Open in Strymiq
                                </a>
                              </Button>
                            ) : null}
                            {!entry.curated ? (
                              <span className="text-[10px] italic text-muted-foreground">
                                Auto-derived from connections
                              </span>
                            ) : null}
                          </div>
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ol>
            </section>
          );
        })}
      </div>
    </div>
  );
}
