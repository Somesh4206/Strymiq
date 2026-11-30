"use client";

/**
 * Empty / error states for the Universe Map.
 */

import { Orbit, SearchX } from "lucide-react";
import { Button } from "@/components/ui/button";
import { hashHref } from "@/hooks/useHashRoute";

export function UniverseOfflineState({ message }: { message: string }) {
  return (
    <div className="mx-auto flex max-w-xl flex-col items-center px-4 py-20 text-center md:px-6">
      <div className="flex size-20 items-center justify-center rounded-3xl border border-border bg-card">
        <SearchX className="size-9 text-primary" aria-hidden />
      </div>
      <h1 className="mt-6 text-2xl font-black tracking-tight text-foreground">
        Universe unavailable
      </h1>
      <p className="mt-3 max-w-md text-sm leading-relaxed text-muted-foreground">{message}</p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Button asChild className="rounded-xl">
          <a href={hashHref("/universe")}>Back to Universe Explorer</a>
        </Button>
        <Button asChild variant="outline" className="rounded-xl">
          <a href={hashHref("/")}>Home</a>
        </Button>
      </div>
    </div>
  );
}

export function UniverseEmptyState() {
  return (
    <div className="mx-auto flex max-w-xl flex-col items-center px-4 py-20 text-center md:px-6">
      <div className="flex size-20 items-center justify-center rounded-3xl border border-border bg-card">
        <Orbit className="size-9 text-primary" aria-hidden />
      </div>
      <h1 className="mt-6 text-2xl font-black tracking-tight text-foreground">
        No universes mapped yet
      </h1>
      <p className="mt-3 max-w-md text-sm leading-relaxed text-muted-foreground">
        Story universes are curated editorial graphs. Seed one with{" "}
        <code className="rounded bg-muted px-1.5 py-0.5 text-xs text-foreground">
          bun run seed:universe
        </code>{" "}
        to bring the Marvel Cinematic Universe map online.
      </p>
    </div>
  );
}
