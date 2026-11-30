"use client";

/**
 * UniverseExplorerView — the landing page for the Universe Map feature.
 * Lists every curated story universe as a rich card with counts and a
 * preview of its focus title.
 */

import { useEffect, useMemo } from "react";
import { ArrowRight, Clapperboard, Loader2, Network, Orbit, Users } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useDocumentTitle } from "@/hooks/useDocumentTitle";
import { useFetch } from "@/hooks/useFetch";
import { fetchUniverses } from "@/api/universe";
import { UniverseEmptyState, UniverseOfflineState } from "@/components/universe/UniverseStates";
import { accentGradient, type UniverseSummary } from "@/lib/universe/types";
import { cn } from "@/lib/utils";

export function UniverseExplorerView() {
  useDocumentTitle("Universe Explorer · Strymiq");
  const { data, loading, error } = useFetch(fetchUniverses, []);

  const universes = useMemo(() => data ?? [], [data]);

  useEffect(() => {
    // Pre-warm nothing; purely presentational landing.
  }, []);

  if (loading) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4">
        <Loader2 className="size-10 animate-spin text-primary" aria-hidden />
        <p className="text-sm text-muted-foreground">Charting story universes…</p>
      </div>
    );
  }

  if (error) {
    return <UniverseOfflineState message={error} />;
  }

  if (universes.length === 0) {
    return <UniverseEmptyState />;
  }

  return (
    <div className="pb-10">
      {/* Hero */}
      <section className="border-b border-border bg-gradient-to-b from-primary/15 via-primary/5 to-transparent">
        <div className="mx-auto max-w-7xl px-4 py-12 text-center md:px-6 md:py-16">
          <div className="mx-auto flex size-16 items-center justify-center rounded-3xl border border-primary/30 bg-primary/15">
            <Orbit className="size-8 text-primary" aria-hidden />
          </div>
          <h1 className="mt-5 text-3xl font-black tracking-tight text-foreground md:text-5xl">
            Universe Explorer
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-sm leading-relaxed text-muted-foreground md:text-base">
            See how the stories connect. Every universe is an interactive map of movies and
            series — shared characters, direct sequels, post-credit setups and multiverse
            crossings — plus a personalized watch roadmap that tells you{" "}
            <span className="font-semibold text-foreground">why</span> each title matters.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-2">
            <Badge variant="outline" className="gap-1.5 rounded-full border-primary/40 bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
              <Network className="size-3.5" aria-hidden /> Interactive graphs
            </Badge>
            <Badge variant="outline" className="gap-1.5 rounded-full border-amber-500/40 bg-amber-500/10 px-3 py-1 text-xs font-semibold text-amber-600 dark:text-amber-400">
              <Clapperboard className="size-3.5" aria-hidden /> Spoiler-safe details
            </Badge>
            <Badge variant="outline" className="gap-1.5 rounded-full border-emerald-500/40 bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
              <Users className="size-3.5" aria-hidden /> Character connections
            </Badge>
          </div>
        </div>
      </section>

      {/* Universe cards */}
      <section aria-label="Story universes" className="mx-auto max-w-7xl px-4 py-8 md:px-6">
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {universes.map((u) => (
            <UniverseCard key={u.slug} universe={u} />
          ))}
        </div>
      </section>
    </div>
  );
}

function UniverseCard({ universe }: { universe: UniverseSummary }) {
  return (
    <article className="group relative flex flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-sm transition-all hover:-translate-y-0.5 hover:border-primary/50 hover:shadow-xl focus-within:border-primary/50">
      <div className={cn("relative h-32 bg-gradient-to-br", accentGradient(universe.accent))}>
        <Network
          className="absolute right-4 top-4 size-8 text-white/40 transition-transform group-hover:scale-110"
          aria-hidden
        />
        <div className="absolute bottom-3 left-4 right-4">
          <h2 className="text-xl font-black tracking-tight text-white drop-shadow-md">
            {universe.name}
          </h2>
          <p className="text-xs font-medium text-white/80">{universe.tagline}</p>
        </div>
      </div>

      <div className="flex flex-1 flex-col p-4">
        <p className="line-clamp-3 text-sm leading-relaxed text-muted-foreground">
          {universe.description}
        </p>

        <div className="mt-3 flex flex-wrap gap-1.5">
          <Badge variant="secondary" className="rounded-md text-[11px]">
            {universe.movieCount} movies
          </Badge>
          <Badge variant="secondary" className="rounded-md text-[11px]">
            {universe.seriesCount} series
          </Badge>
          <Badge variant="secondary" className="rounded-md text-[11px]">
            {universe.characterCount} characters
          </Badge>
          <Badge variant="secondary" className="rounded-md text-[11px]">
            {universe.connectionCount} connections
          </Badge>
        </div>

        <div className="mt-auto pt-4">
          <Button asChild className="w-full gap-2 rounded-xl">
            <a href={`#/universe/${universe.slug}${universe.focusSlug ? `?focus=${universe.focusSlug}` : ""}`}>
              Explore the map
              <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" aria-hidden />
            </a>
          </Button>
        </div>
      </div>
    </article>
  );
}
