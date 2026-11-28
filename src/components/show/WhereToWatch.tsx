"use client";

import { ExternalLink, MapPin, MonitorPlay } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { TvmazeShow } from "@/lib/types";

/**
 * Legal "Where to Watch" module. No streaming-availability provider API is
 * configured for this deployment, so per spec this renders the placeholder
 * plus safe external links to the show's official channels.
 * Strymiq deliberately never proxies, embeds, or scrapes provider catalogs.
 */
export function WhereToWatch({ show }: { show: TvmazeShow }) {
  const officialSite = show.officialSite?.startsWith("http") ? show.officialSite : null;
  const networkSite = show.network?.officialSite?.startsWith("http") ? show.network.officialSite : null;
  const justWatch = `https://www.justwatch.com/us/search?q=${encodeURIComponent(show.name)}`;
  const tvMazePage = show.url?.startsWith("http") ? show.url : null;

  return (
    <section
      aria-labelledby="where-to-watch"
      className="rounded-2xl border border-border bg-card p-5 md:p-6"
    >
      <h2 id="where-to-watch" className="flex items-center gap-2 text-lg font-bold text-foreground">
        <MonitorPlay className="size-5 text-primary" aria-hidden />
        Where to Watch
      </h2>

      <div className="mt-3 flex items-start gap-3 rounded-xl bg-muted/60 p-4 text-sm text-muted-foreground">
        <MapPin className="mt-0.5 size-4 shrink-0" aria-hidden />
        <p>
          No official streaming availability configured for this region.
          Use the official links below — Strymiq only points to legal sources
          and never hosts or embeds episodes.
        </p>
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        {officialSite ? (
          <Button variant="outline" size="sm" asChild className="rounded-lg">
            <a href={officialSite} target="_blank" rel="noopener noreferrer nofollow">
              Official site <ExternalLink className="size-3.5" aria-hidden />
            </a>
          </Button>
        ) : null}
        {networkSite ? (
          <Button variant="outline" size="sm" asChild className="rounded-lg">
            <a href={networkSite} target="_blank" rel="noopener noreferrer nofollow">
              {show.network?.name ?? "Network"} <ExternalLink className="size-3.5" aria-hidden />
            </a>
          </Button>
        ) : null}
        <Button variant="outline" size="sm" asChild className="rounded-lg">
          <a href={justWatch} target="_blank" rel="noopener noreferrer nofollow">
            Find providers (JustWatch) <ExternalLink className="size-3.5" aria-hidden />
          </a>
        </Button>
        {tvMazePage ? (
          <Button variant="ghost" size="sm" asChild className="rounded-lg">
            <a href={tvMazePage} target="_blank" rel="noopener noreferrer nofollow">
              TVMaze page <ExternalLink className="size-3.5" aria-hidden />
            </a>
          </Button>
        ) : null}
      </div>
    </section>
  );
}
