"use client";

/**
 * UniverseMapView — the full Universe Map experience for one universe.
 *
 * Three modes (NotebookLM-style Graph, storyline Tree, Watch Roadmap),
 * a focus-title selector, kind/character/connection filters, and a
 * localStorage-backed "watched" set that powers universe progress.
 * The focus + mode live in the URL (#/universe/mcu?focus=…&view=…)
 * so maps are shareable and refresh-safe.
 */

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  ArrowLeft,
  Loader2,
  Map as MapIcon,
  Network,
  Route,
  TreePine,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Toggle } from "@/components/ui/toggle";
import { useToast } from "@/hooks/use-toast";
import { useDocumentTitle } from "@/hooks/useDocumentTitle";
import { useLocalStorage } from "@/hooks/useLocalStorage";
import { useHashRoute, navigate } from "@/hooks/useHashRoute";
import { fetchUniverseGraph } from "@/api/universe";
import { clearApiCache } from "@/api/httpClient";
import { UniverseGraph } from "@/components/universe/UniverseGraph";
import { UniverseSidebar } from "@/components/universe/UniverseSidebar";
import { UniverseTreeView } from "@/components/universe/UniverseTreeView";
import { WatchRoadmap } from "@/components/universe/WatchRoadmap";
import { UniverseOfflineState } from "@/components/universe/UniverseStates";
import type { GraphFilters } from "@/lib/universe/graph-builder";
import type { UniverseConnectionDTO, UniverseGraphDTO } from "@/lib/universe/types";
import { cn } from "@/lib/utils";

type ViewMode = "graph" | "tree" | "roadmap";

const WATCHED_KEY = (slug: string) => `strymiq:universe-watched:${slug}`;

function validateWatched(v: unknown): string[] | null {
  if (!Array.isArray(v)) return null;
  const ok = v.every((x) => typeof x === "string" && /^[A-Za-z0-9_-]{1,64}$/.test(x));
  return ok ? (v as string[]) : null;
}

export function UniverseMapView({ slug }: { slug: string }) {
  const route = useHashRoute();
  const { toast } = useToast();
  useDocumentTitle("Universe Map · Strymiq");

  const [data, setData] = useState<UniverseGraphDTO | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Focus + view mode synced to the URL query.
  const focusParam = route.query.get("focus") ?? undefined;
  const viewParam = (route.query.get("view") ?? "graph") as ViewMode;
  const view: ViewMode = ["graph", "tree", "roadmap"].includes(viewParam) ? viewParam : "graph";

  const focusSlug = data
    ? (data.media.find((m) => m.slug === focusParam)?.slug ?? data.focusSlug)
    : "";

  const [selectedSlug, setSelectedSlug] = useState<string | null>(null);
  const [selectedEdge, setSelectedEdge] = useState<UniverseConnectionDTO | null>(null);
  const [showFilters, setShowFilters] = useState(false);
  const [filters, setFilters] = useState<GraphFilters>({
    kinds: { movies: true, series: true },
    characters: true,
    connectionTypes: new Set<string>(),
    confidence: { confirmed: true, likely: true, unverified: true },
  });

  const [watched, setWatched, hydrated] = useLocalStorage<string[]>(
    WATCHED_KEY(slug),
    validateWatched,
    [],
  );
  const watchedSet = useMemo(() => new Set(watched), [watched]);

  // Load the graph payload.
  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError(null);
    fetchUniverseGraph(slug, undefined, controller.signal)
      .then(({ data }) => {
        setData(data);
        setLoading(false);
      })
      .catch((err: unknown) => {
        if ((err as Error).name === "AbortError") return;
        setError(err instanceof Error ? err.message : "Failed to load this universe.");
        setLoading(false);
      });
    return () => controller.abort();
  }, [slug]);

  // Reset selection when switching universes.
  useEffect(() => {
    setSelectedSlug(null);
    setSelectedEdge(null);
  }, [slug]);

  const setFocus = useCallback(
    (next: string) => {
      setSelectedSlug(null);
      setSelectedEdge(null);
      clearApiCache("/api/universe");
      navigate(`/universe/${slug}?focus=${encodeURIComponent(next)}&view=${view}`, {
        replace: true,
      });
      // Re-fetch so the roadmap matches the new focus.
      fetchUniverseGraph(slug, next)
        .then(({ data: fresh }) => setData(fresh))
        .catch(() => undefined);
    },
    [slug, view],
  );

  const setView = useCallback(
    (next: ViewMode) => {
      navigate(`/universe/${slug}?focus=${encodeURIComponent(focusSlug)}&view=${next}`, {
        replace: true,
      });
    },
    [slug, focusSlug],
  );

  const toggleWatched = useCallback(
    (mediaSlug: string) => {
      setWatched((prev) => {
        const next = prev.includes(mediaSlug)
          ? prev.filter((s) => s !== mediaSlug)
          : [...prev, mediaSlug];
        return next;
      });
      const media = data?.media.find((m) => m.slug === mediaSlug);
      if (media) {
        toast({
          title: watchedSet.has(mediaSlug) ? "Marked as unwatched" : "Marked as watched",
          description: media.title,
        });
      }
    },
    [data, setWatched, toast, watchedSet],
  );

  const onSelectNode = useCallback((nodeSlug: string | null) => {
    setSelectedEdge(null);
    setSelectedSlug(nodeSlug);
  }, []);

  const onSelectEdge = useCallback((connection: UniverseConnectionDTO) => {
    setSelectedEdge(connection);
  }, []);

  const mediaBySlug = useMemo(
    () => new Map((data?.media ?? []).map((m) => [m.slug, m])),
    [data],
  );

  if (loading) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4">
        <Loader2 className="size-10 animate-spin text-primary" aria-hidden />
        <p className="text-sm text-muted-foreground">Mapping the universe…</p>
      </div>
    );
  }

  if (error || !data) {
    return <UniverseOfflineState message={error ?? "Universe not found."} />;
  }

  const focusMedia = mediaBySlug.get(focusSlug) ?? data.media[0];
  const allTypes = new Set(data.connections.map((c) => c.type));
  const effectiveFilters: GraphFilters = {
    ...filters,
    connectionTypes:
      filters.connectionTypes.size > 0 ? filters.connectionTypes : new Set(allTypes),
  };

  return (
    <div className="pb-8">
      {/* Universe header */}
      <div className="border-b border-border bg-gradient-to-b from-primary/10 via-transparent to-transparent">
        <div className="mx-auto max-w-7xl px-4 py-6 md:px-6">
          <Button
            variant="ghost"
            size="sm"
            className="mb-3 gap-2 rounded-xl text-muted-foreground"
            onClick={() => navigate("/universe")}
          >
            <ArrowLeft className="size-4" aria-hidden /> All universes
          </Button>

          <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <Network className="size-5 shrink-0 text-primary" aria-hidden />
                <h1 className="truncate text-2xl font-black tracking-tight text-foreground md:text-3xl">
                  {data.universe.name}
                </h1>
              </div>
              <p className="mt-1 text-sm text-muted-foreground">
                {data.universe.tagline} · {data.media.length} titles ·{" "}
                {data.characters.length} characters · {data.connections.length} connections
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="flex items-center gap-2">
                <label
                  htmlFor="universe-focus"
                  className="text-xs font-semibold uppercase tracking-wider text-muted-foreground"
                >
                  Focus
                </label>
                <Select value={focusSlug} onValueChange={setFocus}>
                  <SelectTrigger id="universe-focus" className="w-56 rounded-xl">
                    <SelectValue placeholder="Choose a title" />
                  </SelectTrigger>
                  <SelectContent className="max-h-80">
                    {data.media.map((m) => (
                      <SelectItem key={m.slug} value={m.slug}>
                        {m.title} {m.year ? `(${m.year})` : ""}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>

          {/* Mode tabs + filters */}
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
            <Tabs value={view} onValueChange={(v) => setView(v as ViewMode)}>
              <TabsList className="rounded-xl">
                <TabsTrigger value="graph" className="gap-1.5 rounded-lg">
                  <MapIcon className="size-4" aria-hidden /> Graph
                </TabsTrigger>
                <TabsTrigger value="tree" className="gap-1.5 rounded-lg">
                  <TreePine className="size-4" aria-hidden /> Tree
                </TabsTrigger>
                <TabsTrigger value="roadmap" className="gap-1.5 rounded-lg">
                  <Route className="size-4" aria-hidden /> Watch Roadmap
                </TabsTrigger>
              </TabsList>
            </Tabs>

            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                aria-expanded={showFilters}
                aria-label="Toggle filters"
                className={cn(
                  "gap-2 rounded-xl",
                  showFilters && "border-primary/60 text-primary",
                )}
                onClick={() => setShowFilters((v) => !v)}
              >
                Filters
              </Button>
            </div>
          </div>

          {showFilters ? (
            <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 rounded-xl border border-border bg-card/70 p-3">
              <div className="flex items-center gap-2">
                <span className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                  Type
                </span>
                <Toggle
                  size="sm"
                  pressed={filters.kinds.movies}
                  onPressedChange={(v) =>
                    setFilters((f) => ({ ...f, kinds: { ...f.kinds, movies: v } }))
                  }
                  aria-label="Toggle movies"
                  className="gap-1.5 rounded-lg text-xs"
                >
                  Movies
                </Toggle>
                <Toggle
                  size="sm"
                  pressed={filters.kinds.series}
                  onPressedChange={(v) =>
                    setFilters((f) => ({ ...f, kinds: { ...f.kinds, series: v } }))
                  }
                  aria-label="Toggle series"
                  className="gap-1.5 rounded-lg text-xs"
                >
                  Series
                </Toggle>
              </div>

              <div className="flex items-center gap-2">
                <span className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                  Nodes
                </span>
                <Toggle
                  size="sm"
                  pressed={filters.characters}
                  onPressedChange={(v) => setFilters((f) => ({ ...f, characters: v }))}
                  aria-label="Toggle character nodes"
                  className="gap-1.5 rounded-lg text-xs"
                >
                  Characters
                </Toggle>
              </div>

              <div className="flex items-center gap-2">
                <span className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                  Confidence
                </span>
                {(["confirmed", "likely", "unverified"] as const).map((key) => (
                  <Toggle
                    key={key}
                    size="sm"
                    pressed={filters.confidence[key]}
                    onPressedChange={(v) =>
                      setFilters((f) => ({
                        ...f,
                        confidence: { ...f.confidence, [key]: v },
                      }))
                    }
                    aria-label={`Toggle ${key} connections`}
                    className="gap-1.5 rounded-lg text-xs capitalize"
                  >
                    {key}
                  </Toggle>
                ))}
              </div>
            </div>
          ) : null}
        </div>
      </div>

      {/* Body per mode */}
      {view === "graph" ? (
        <div
          className={cn(
            "mx-auto grid max-w-7xl gap-4 px-4 py-4 md:px-6",
            selectedSlug || selectedEdge
              ? "lg:grid-cols-[minmax(0,1fr)_360px]"
              : "lg:grid-cols-1",
          )}
        >
          <div className="h-[68vh] min-h-[520px] overflow-hidden rounded-2xl border border-border bg-card/40">
            <UniverseGraph
              media={data.media}
              characters={data.characters}
              connections={data.connections}
              focusSlug={focusSlug}
              filters={effectiveFilters}
              selectedSlug={selectedSlug}
              watched={hydrated ? watchedSet : new Set<string>()}
              onSelectNode={onSelectNode}
              onSelectEdge={onSelectEdge}
            />
          </div>

          {selectedSlug || selectedEdge ? (
            <div className="h-[68vh] min-h-[520px] lg:max-h-[calc(100vh-8rem)] lg:sticky lg:top-20">
              <UniverseSidebar
                mediaBySlug={mediaBySlug}
                characters={data.characters}
                connections={data.connections}
                selectedSlug={selectedSlug}
                selectedEdge={selectedEdge}
                watched={watchedSet}
                onToggleWatched={toggleWatched}
                onClose={() => {
                  setSelectedSlug(null);
                  setSelectedEdge(null);
                }}
              />
            </div>
          ) : null}
        </div>
      ) : view === "tree" ? (
        <UniverseTreeView
          media={data.media}
          connections={data.connections}
          focusSlug={focusSlug}
          watched={watchedSet}
          onToggleWatched={toggleWatched}
        />
      ) : (
        <WatchRoadmap
          roadmap={data.roadmap}
          focusTitle={focusMedia?.title ?? data.universe.name}
          watched={watchedSet}
          onToggleWatched={toggleWatched}
        />
      )}
    </div>
  );
}
