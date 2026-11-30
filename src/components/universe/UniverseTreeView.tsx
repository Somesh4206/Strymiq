"use client";

/**
 * Tree view — the universe as collapsible storyline branches rooted at
 * the focus title. Each cluster (Multiverse Saga, Wakanda, X-Men, …)
 * expands into its titles with connection badges, confidence chips and
 * watched toggles. A chronological "release timeline" strip runs at top.
 */

import { useMemo, useState } from "react";
import {
  ChevronRight,
  Eye,
  EyeOff,
  Film,
  Tv,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import {
  CONFIDENCE_META,
  clusterLabel,
  connectionMeta,
  type UniverseConnectionDTO,
  type UniverseMediaDTO,
} from "@/lib/universe/types";

interface UniverseTreeViewProps {
  media: UniverseMediaDTO[];
  connections: UniverseConnectionDTO[];
  focusSlug: string;
  watched: Set<string>;
  onToggleWatched: (slug: string) => void;
}

export function UniverseTreeView({
  media,
  connections,
  focusSlug,
  watched,
  onToggleWatched,
}: UniverseTreeViewProps) {
  const focus = media.find((m) => m.slug === focusSlug);
  const [openClusters, setOpenClusters] = useState<Set<string>>(
    () => new Set(media.map((m) => m.cluster)),
  );

  const byCluster = useMemo(() => {
    const map = new Map<string, UniverseMediaDTO[]>();
    for (const m of media) {
      if (m.slug === focusSlug) continue;
      if (!map.has(m.cluster)) map.set(m.cluster, []);
      map.get(m.cluster)!.push(m);
    }
    // Sort each cluster chronologically, heaviest cluster first.
    for (const list of map.values()) {
      list.sort((a, b) => (a.year ?? 9999) - (b.year ?? 9999));
    }
    return [...map.entries()].sort((a, b) => b[1].length - a[1].length);
  }, [media, focusSlug]);

  const connectionsFor = (slug: string) =>
    connections.filter((c) => c.fromSlug === slug || c.toSlug === slug);

  const toggleCluster = (cluster: string) =>
    setOpenClusters((prev) => {
      const next = new Set(prev);
      if (next.has(cluster)) next.delete(cluster);
      else next.add(cluster);
      return next;
    });

  return (
    <div className="mx-auto max-w-4xl px-4 py-6 md:px-6">
      {/* Root */}
      {focus ? (
        <div className="rounded-2xl border border-primary/50 bg-gradient-to-br from-primary/15 via-card to-card p-4 shadow-lg">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-primary">
                Story root
              </p>
              <h2 className="mt-0.5 text-lg font-bold text-foreground">{focus.title}</h2>
              <p className="text-sm text-muted-foreground">{focus.year ?? ""}</p>
            </div>
            <WatchedChip
              watched={watched.has(focus.slug)}
              onClick={() => onToggleWatched(focus.slug)}
            />
          </div>
          <p className="mt-2 text-sm leading-relaxed text-foreground/80">{focus.overview}</p>
        </div>
      ) : null}

      {/* Branches */}
      <div className="mt-4 space-y-2.5" role="tree" aria-label="Storyline branches">
        {byCluster.map(([cluster, items]) => {
          const open = openClusters.has(cluster);
          return (
            <div
              key={cluster}
              className="overflow-hidden rounded-xl border border-border bg-card"
            >
              <button
                type="button"
                onClick={() => toggleCluster(cluster)}
                className="flex w-full items-center gap-2 px-4 py-3 text-left transition-colors hover:bg-accent/50"
              >
                <ChevronRight
                  className={cn("size-4 shrink-0 text-muted-foreground transition-transform", open && "rotate-90")}
                  aria-hidden
                />
                <span className="flex-1 text-sm font-bold text-foreground">
                  {clusterLabel(cluster)}
                </span>
                <span className="rounded-md bg-muted px-1.5 py-0.5 text-[11px] font-semibold text-muted-foreground">
                  {items.length} {items.length === 1 ? "title" : "titles"}
                </span>
              </button>

              {open ? (
                <ul className="border-t border-border">
                  {items.map((m) => {
                    const links = connectionsFor(m.slug);
                    const strongest = links[0];
                    const meta = strongest ? connectionMeta(strongest.type) : null;
                    const conf = strongest ? CONFIDENCE_META[strongest.confidence] : null;
                    return (
                      <li
                        key={m.slug}
                        className="flex items-center gap-3 border-b border-border/60 px-4 py-2.5 last:border-b-0 hover:bg-accent/30"
                      >
                        <span
                          className={cn(
                            "flex size-9 shrink-0 items-center justify-center rounded-lg text-white",
                            m.kind === "SERIES" ? "bg-teal-600" : "bg-amber-600",
                          )}
                          title={m.kind === "SERIES" ? "Series" : "Film"}
                        >
                          {m.kind === "SERIES" ? <Tv className="size-4" aria-hidden /> : <Film className="size-4" aria-hidden />}
                        </span>
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-semibold text-foreground">{m.title}</p>
                          <div className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] text-muted-foreground">
                            <span>{m.year ?? "—"}</span>
                            {meta ? (
                              <Badge
                                variant="outline"
                                className="h-4 border-transparent px-1 text-[9px] font-bold text-white"
                                style={{ backgroundColor: meta.color }}
                              >
                                {meta.short}
                              </Badge>
                            ) : null}
                            {conf && strongest && strongest.confidence !== "CONFIRMED" ? (
                              <span className={cn("rounded border px-1 py-px text-[9px] font-semibold", conf.badgeClass)}>
                                {conf.label}
                              </span>
                            ) : null}
                            {m.status !== "RELEASED" ? (
                              <span className="rounded border border-rose-500/40 bg-rose-500/10 px-1 py-px text-[9px] font-semibold text-rose-600 dark:text-rose-400">
                                {m.status === "UPCOMING" ? "Upcoming" : "TBA"}
                              </span>
                            ) : null}
                          </div>
                        </div>
                        <WatchedChip
                          watched={watched.has(m.slug)}
                          onClick={() => onToggleWatched(m.slug)}
                        />
                      </li>
                    );
                  })}
                </ul>
              ) : null}
            </div>
          );
        })}
      </div>
    </div>
  );
}

function WatchedChip({ watched, onClick }: { watched: boolean; onClick: () => void }) {
  return (
    <Button
      variant="ghost"
      size="icon"
      aria-label={watched ? "Mark as unwatched" : "Mark as watched"}
      aria-pressed={watched}
      onClick={(e) => {
        e.stopPropagation();
        onClick();
      }}
      className={cn(
        "size-9 shrink-0 rounded-xl",
        watched
          ? "text-emerald-500 hover:bg-emerald-500/10 hover:text-emerald-400"
          : "text-muted-foreground hover:text-foreground",
      )}
    >
      {watched ? <Eye className="size-4.5" aria-hidden /> : <EyeOff className="size-4.5" aria-hidden />}
    </Button>
  );
}
