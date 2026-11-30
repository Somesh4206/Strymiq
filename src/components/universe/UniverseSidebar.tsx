"use client";

/**
 * Detail sidebar for the selected node (title or character) or the
 * selected connection edge. Spoiler-gated explanations stay hidden
 * behind an explicit reveal control.
 */

import { useState } from "react";
import {
  ArrowLeftRight,
  Eye,
  ExternalLink,
  Film,
  Info,
  ShieldQuestion,
  Sparkles,
  Tv,
  Users,
  X,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";
import { hashHref } from "@/hooks/useHashRoute";
import {
  CONFIDENCE_META,
  accentGradient,
  connectionMeta,
  type UniverseCharacterDTO,
  type UniverseConnectionDTO,
  type UniverseMediaDTO,
} from "@/lib/universe/types";
import {
  connectionsFor,
  mediaInitials,
} from "@/lib/universe/graph-builder";

interface UniverseSidebarProps {
  mediaBySlug: Map<string, UniverseMediaDTO>;
  characters: UniverseCharacterDTO[];
  connections: UniverseConnectionDTO[];
  selectedSlug: string | null;
  selectedEdge: UniverseConnectionDTO | null;
  watched: Set<string>;
  onToggleWatched: (slug: string) => void;
  onClose: () => void;
}

export function UniverseSidebar({
  mediaBySlug,
  characters,
  connections,
  selectedSlug,
  selectedEdge,
  watched,
  onToggleWatched,
  onClose,
}: UniverseSidebarProps) {
  // An edge selection takes precedence over the last node selection.
  if (selectedEdge) {
    return (
      <EdgeDetails
        edge={selectedEdge}
        mediaBySlug={mediaBySlug}
        onClose={onClose}
      />
    );
  }

  if (!selectedSlug) return null;

  if (selectedSlug.startsWith("char:")) {
    const character = characters.find((c) => `char:${c.slug}` === selectedSlug);
    if (!character) return null;
    return (
      <CharacterDetails
        character={character}
        mediaBySlug={mediaBySlug}
        onClose={onClose}
      />
    );
  }

  const media = mediaBySlug.get(selectedSlug);
  if (!media) return null;

  return (
    <TitleDetails
      media={media}
      connections={connectionsFor(media.slug, connections)}
      mediaBySlug={mediaBySlug}
      characters={characters}
      watched={watched.has(media.slug)}
      onToggleWatched={onToggleWatched}
      onClose={onClose}
    />
  );
}

// ---------------------------------------------------------------------------
// Title details
// ---------------------------------------------------------------------------

function TitleDetails({
  media,
  connections,
  mediaBySlug,
  characters,
  watched,
  onToggleWatched,
  onClose,
}: {
  media: UniverseMediaDTO;
  connections: UniverseConnectionDTO[];
  mediaBySlug: Map<string, UniverseMediaDTO>;
  characters: UniverseCharacterDTO[];
  watched: boolean;
  onToggleWatched: (slug: string) => void;
  onClose: () => void;
}) {
  const [revealed, setRevealed] = useState<Set<string>>(new Set());

  const other = (c: UniverseConnectionDTO) =>
    mediaBySlug.get(c.fromSlug === media.slug ? c.toSlug : c.fromSlug);

  const appearing = characters.filter((c) =>
    c.appearances.some((a) => a.mediaSlug === media.slug),
  );

  return (
    <aside
      aria-label={`${media.title} details`}
      className="flex h-full w-full flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-xl"
    >
      {/* Poster header */}
      <div className={cn("relative h-36 shrink-0 bg-gradient-to-br", accentGradient(media.accent))}>
        {media.posterUrl ? (
          <img src={media.posterUrl} alt="" className="size-full object-cover object-top" />
        ) : (
          <div className="flex size-full items-center justify-center text-5xl font-black text-white/90">
            {mediaInitials(media)}
          </div>
        )}
        <Button
          variant="secondary"
          size="icon"
          aria-label="Close details"
          className="absolute right-2 top-2 size-8 rounded-lg bg-background/70 backdrop-blur-sm"
          onClick={onClose}
        >
          <X className="size-4" aria-hidden />
        </Button>
        <div className="absolute bottom-2 left-3 flex items-center gap-1.5">
          <Badge className="gap-1 bg-background/85 text-foreground backdrop-blur-sm">
            {media.kind === "SERIES" ? <Tv className="size-3" aria-hidden /> : <Film className="size-3" aria-hidden />}
            {media.kind === "SERIES" ? "Series" : "Film"}
          </Badge>
          {media.status !== "RELEASED" ? (
            <Badge className="gap-1 bg-rose-500/90 text-white backdrop-blur-sm">
              <Sparkles className="size-3" aria-hidden />
              {media.status === "UPCOMING" ? "Upcoming" : "In development"}
            </Badge>
          ) : null}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-4">
        <h2 className="text-lg font-bold leading-tight text-foreground">{media.title}</h2>
        <p className="mt-0.5 text-sm text-muted-foreground">
          {media.year ?? "—"}
          {media.kind === "SERIES" && media.endYear ? `–${media.endYear}` : ""}
        </p>

        <p className="mt-3 text-sm leading-relaxed text-foreground/85">{media.overview}</p>

        <div className="mt-4 flex flex-wrap gap-2">
          <Button
            size="sm"
            variant={watched ? "default" : "outline"}
            className={cn("gap-2 rounded-xl", watched && "bg-emerald-600 hover:bg-emerald-600/90")}
            onClick={() => onToggleWatched(media.slug)}
          >
            <Eye className="size-4" aria-hidden />
            {watched ? "Watched" : "Mark watched"}
          </Button>
          {media.tvmazeShowId ? (
            <Button asChild size="sm" variant="outline" className="gap-2 rounded-xl">
              <a href={hashHref(`/show/${media.tvmazeShowId}`)}>
                <ExternalLink className="size-4" aria-hidden />
                Open in Strymiq
              </a>
            </Button>
          ) : null}
        </div>

        {/* Characters */}
        {appearing.length > 0 ? (
          <section className="mt-6">
            <h3 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-muted-foreground">
              <Users className="size-3.5" aria-hidden /> Characters here
            </h3>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {appearing.map((c) => (
                <Badge
                  key={c.slug}
                  variant="outline"
                  className="max-w-full truncate border-border bg-background font-medium"
                  title={c.subtitle}
                >
                  {c.name}
                </Badge>
              ))}
            </div>
          </section>
        ) : null}

        {/* Connections */}
        <section className="mt-6">
          <h3 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-muted-foreground">
            <ArrowLeftRight className="size-3.5" aria-hidden />
            Connections ({connections.length})
          </h3>
          {connections.length === 0 ? (
            <p className="mt-2 text-sm text-muted-foreground">
              No direct connections in the current view.
            </p>
          ) : (
            <ul className="mt-2 space-y-2.5">
              {connections.map((c) => {
                const meta = connectionMeta(c.type);
                const conf = CONFIDENCE_META[c.confidence];
                const target = other(c);
                const spoiler = c.spoilerLevel !== "NONE";
                const isOpen = revealed.has(c.id);
                return (
                  <li key={c.id} className="rounded-xl border border-border bg-background p-2.5">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-foreground">
                          {target?.title ?? "Unknown title"}
                        </p>
                        <div className="mt-1 flex flex-wrap items-center gap-1.5">
                          <Badge
                            variant="outline"
                            className="gap-1 border-transparent px-1.5 text-[10px] font-bold text-white"
                            style={{ backgroundColor: meta.color }}
                          >
                            {meta.short}
                          </Badge>
                          <span
                            className={cn(
                              "inline-flex items-center gap-1 rounded-md border px-1.5 py-0.5 text-[10px] font-semibold",
                              conf.badgeClass,
                            )}
                            title={conf.description}
                          >
                            <ShieldQuestion className="size-3" aria-hidden />
                            {conf.label}
                          </span>
                        </div>
                      </div>
                      <span className="shrink-0 text-[11px] text-muted-foreground">
                        {target?.year ?? ""}
                      </span>
                    </div>

                    <p className="mt-1.5 text-xs font-medium text-foreground/80">{c.label}</p>

                    {spoiler && !isOpen ? (
                      <button
                        type="button"
                        onClick={() => setRevealed((prev) => new Set(prev).add(c.id))}
                        className="mt-1.5 inline-flex items-center gap-1.5 rounded-lg border border-amber-500/40 bg-amber-500/10 px-2 py-1 text-[11px] font-semibold text-amber-600 transition-colors hover:bg-amber-500/20 dark:text-amber-400"
                      >
                        <Info className="size-3" aria-hidden />
                        Reveal explanation ({c.spoilerLevel.toLowerCase()} spoiler)
                      </button>
                    ) : (
                      <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                        {c.explanation}
                      </p>
                    )}

                    {c.evidenceUrl ? (
                      <a
                        href={c.evidenceUrl}
                        target="_blank"
                        rel="noopener noreferrer nofollow"
                        className="mt-1.5 inline-flex items-center gap-1 text-[11px] text-primary hover:underline"
                      >
                        <ExternalLink className="size-3" aria-hidden /> Official source
                      </a>
                    ) : null}
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      </div>
    </aside>
  );
}

// ---------------------------------------------------------------------------
// Character details
// ---------------------------------------------------------------------------

function CharacterDetails({
  character,
  mediaBySlug,
  onClose,
}: {
  character: UniverseCharacterDTO;
  mediaBySlug: Map<string, UniverseMediaDTO>;
  onClose: () => void;
}) {
  const initials = character.name
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0]!.toUpperCase())
    .join("");

  return (
    <aside
      aria-label={`${character.name} details`}
      className="flex h-full w-full flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-xl"
    >
      <div className={cn("relative flex h-36 shrink-0 items-center justify-center bg-gradient-to-br", accentGradient(character.colorKey))}>
        <div className="flex size-20 items-center justify-center rounded-full bg-background/25 text-3xl font-black text-white backdrop-blur-sm">
          {initials}
        </div>
        <Button
          variant="secondary"
          size="icon"
          aria-label="Close details"
          className="absolute right-2 top-2 size-8 rounded-lg bg-background/70 backdrop-blur-sm"
          onClick={onClose}
        >
          <X className="size-4" aria-hidden />
        </Button>
      </div>

      <div className="flex-1 overflow-y-auto p-4">
        <h2 className="text-lg font-bold leading-tight text-foreground">{character.name}</h2>
        {character.subtitle ? (
          <p className="mt-0.5 text-sm italic text-muted-foreground">{character.subtitle}</p>
        ) : null}

        <Separator className="my-4" />

        <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
          Appears in ({character.appearances.length})
        </h3>
        <ul className="mt-2 space-y-1.5">
          {character.appearances.map((ap) => {
            const m = mediaBySlug.get(ap.mediaSlug);
            if (!m) return null;
            return (
              <li
                key={ap.mediaSlug}
                className="flex items-center justify-between gap-2 rounded-lg border border-border bg-background px-2.5 py-1.5"
              >
                <span className="min-w-0">
                  <span className="block truncate text-sm font-medium text-foreground">{m.title}</span>
                  <span className="text-[11px] text-muted-foreground">{m.year ?? ""}</span>
                </span>
                <Badge
                  variant="outline"
                  className={cn(
                    "shrink-0 text-[10px] font-semibold",
                    ap.role === "MAIN"
                      ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
                      : ap.role === "RECURRING"
                        ? "border-amber-500/40 bg-amber-500/10 text-amber-600 dark:text-amber-400"
                        : "border-slate-500/40 bg-slate-500/10 text-slate-600 dark:text-slate-400",
                  )}
                >
                  {ap.role === "MAIN" ? "Main" : ap.role === "RECURRING" ? "Recurring" : "Cameo"}
                </Badge>
              </li>
            );
          })}
        </ul>
      </div>
    </aside>
  );
}

// ---------------------------------------------------------------------------
// Edge (connection) details
// ---------------------------------------------------------------------------

function EdgeDetails({
  edge,
  mediaBySlug,
  onClose,
}: {
  edge: UniverseConnectionDTO;
  mediaBySlug: Map<string, UniverseMediaDTO>;
  onClose: () => void;
}) {
  const meta = connectionMeta(edge.type);
  const conf = CONFIDENCE_META[edge.confidence];
  const from = mediaBySlug.get(edge.fromSlug);
  const to = mediaBySlug.get(edge.toSlug);
  const [revealed, setRevealed] = useState(false);
  const spoiler = edge.spoilerLevel !== "NONE";

  return (
    <aside
      aria-label="Connection details"
      className="flex h-full w-full flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-xl"
    >
      <div
        className="relative flex h-24 shrink-0 items-center justify-center"
        style={{ backgroundColor: `${meta.color}22` }}
      >
        <ArrowLeftRight className="size-8" style={{ color: meta.color }} aria-hidden />
        <Button
          variant="secondary"
          size="icon"
          aria-label="Close details"
          className="absolute right-2 top-2 size-8 rounded-lg bg-background/70 backdrop-blur-sm"
          onClick={onClose}
        >
          <X className="size-4" aria-hidden />
        </Button>
      </div>

      <div className="flex-1 overflow-y-auto p-4">
        <h2 className="text-base font-bold leading-tight text-foreground">
          {from?.title} <span className="text-muted-foreground">→</span> {to?.title}
        </h2>

        <div className="mt-2 flex flex-wrap items-center gap-1.5">
          <Badge
            variant="outline"
            className="gap-1 border-transparent px-1.5 text-[11px] font-bold text-white"
            style={{ backgroundColor: meta.color }}
          >
            {meta.label}
          </Badge>
          <span
            className={cn(
              "inline-flex items-center gap-1 rounded-md border px-1.5 py-0.5 text-[10px] font-semibold",
              conf.badgeClass,
            )}
            title={conf.description}
          >
            <ShieldQuestion className="size-3" aria-hidden />
            {conf.label}
          </span>
        </div>

        <p className="mt-3 text-sm font-medium text-foreground/90">{edge.label}</p>
        <p className="mt-0.5 text-xs text-muted-foreground">{meta.description}</p>

        <Separator className="my-4" />

        {spoiler && !revealed ? (
          <button
            type="button"
            onClick={() => setRevealed(true)}
            className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg border border-amber-500/40 bg-amber-500/10 px-3 py-2 text-xs font-semibold text-amber-600 transition-colors hover:bg-amber-500/20 dark:text-amber-400"
          >
            <Info className="size-3.5" aria-hidden />
            Reveal explanation ({edge.spoilerLevel.toLowerCase()} spoiler)
          </button>
        ) : (
          <p className="text-sm leading-relaxed text-foreground/85">{edge.explanation}</p>
        )}

        {edge.evidenceUrl ? (
          <a
            href={edge.evidenceUrl}
            target="_blank"
            rel="noopener noreferrer nofollow"
            className="mt-3 inline-flex items-center gap-1 text-xs text-primary hover:underline"
          >
            <ExternalLink className="size-3" aria-hidden /> Official source
          </a>
        ) : null}
      </div>
    </aside>
  );
}
