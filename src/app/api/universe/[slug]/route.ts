import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { clientKey, rateLimit } from "@/lib/rate-limit";
import {
  isAppearanceRole,
  isConfidence,
  isConnectionType,
  isMediaStatus,
  isSpoilerLevel,
  isUniverseMediaKind,
  type UniverseCharacterDTO,
  type UniverseConnectionDTO,
  type UniverseGraphDTO,
  type UniverseMediaDTO,
} from "@/lib/universe/types";
import { computeRoadmap } from "@/lib/universe/roadmap";
import { enrichUniversePosters } from "@/lib/universe/tvmaze-enrich";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * GET /api/universe/[slug]?focus=<mediaSlug>
 *
 * Full graph payload for one universe: media nodes, characters,
 * typed connections and the watch roadmap for the requested focus
 * (defaults to the universe's showcase focus). Series posters are
 * enriched from TVMaze on first serve. Public, editorial data.
 */
export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ slug: string }> },
) {
  if (!rateLimit(clientKey(req, "universe-graph"), 120)) {
    return NextResponse.json({ error: "Too many requests." }, { status: 429 });
  }

  const { slug } = await params;
  if (!/^[a-z0-9-]{1,64}$/.test(slug)) {
    return NextResponse.json({ error: "Universe not found." }, { status: 404 });
  }

  const universe = await db.universe.findUnique({ where: { slug } });
  if (!universe) {
    return NextResponse.json({ error: "Universe not found." }, { status: 404 });
  }

  // Best-effort poster enrichment (silent on failure — initials tiles kick in).
  await enrichUniversePosters(universe.id).catch(() => undefined);

  const [mediaRows, characterRows, connectionRows] = await Promise.all([
    db.universeMedia.findMany({
      where: { universeId: universe.id },
      orderBy: [{ year: "asc" }, { title: "asc" }],
    }),
    db.universeCharacter.findMany({
      where: { universeId: universe.id },
      include: { appearances: { include: { media: { select: { slug: true } } } } },
      orderBy: { name: "asc" },
    }),
    db.universeConnection.findMany({ where: { universeId: universe.id } }),
  ]);

  const media: UniverseMediaDTO[] = mediaRows.map((m) => ({
    id: m.id,
    slug: m.slug,
    title: m.title,
    kind: isUniverseMediaKind(m.kind) ? m.kind : "MOVIE",
    year: m.year,
    endYear: m.endYear,
    overview: m.overview,
    posterUrl: m.posterUrl,
    accent: m.accent,
    cluster: m.cluster,
    releaseOrder: m.releaseOrder,
    tvmazeShowId: m.tvmazeShowId,
    status: isMediaStatus(m.status) ? m.status : "RELEASED",
  }));

  const bySlug = new Map(media.map((m) => [m.slug, m]));

  // Resolve the focus: explicit ?focus= param → universe default → first title.
  const requestedFocus = req.nextUrl.searchParams.get("focus")?.trim() ?? "";
  let focusSlug = bySlug.has(requestedFocus)
    ? requestedFocus
    : (bySlug.get(universe.focusSlug)?.slug ?? media[0]?.slug ?? "");

  const characters: UniverseCharacterDTO[] = characterRows.map((c) => ({
    id: c.id,
    slug: c.slug,
    name: c.name,
    subtitle: c.subtitle,
    colorKey: c.colorKey,
    appearances: c.appearances
      .map((ap) => ({
        mediaSlug: ap.media.slug,
        role: isAppearanceRole(ap.role) ? ap.role : ("RECURRING" as const),
      }))
      .filter((ap) => bySlug.has(ap.mediaSlug)),
  }));

  const mediaById = new Map(mediaRows.map((m) => [m.id, m]));
  const connections: UniverseConnectionDTO[] = connectionRows
    .map((c) => {
      const from = mediaById.get(c.fromMediaId);
      const to = mediaById.get(c.toMediaId);
      return { c, from, to };
    })
    .filter(({ from, to }) => from && to)
    .map(({ c, from, to }) => ({
      id: c.id,
      fromSlug: from!.slug,
      toSlug: to!.slug,
      type: isConnectionType(c.type) ? c.type : "STORY_REFERENCE",
      label: c.label,
      explanation: c.explanation,
      evidenceUrl: c.evidenceUrl,
      confidence: isConfidence(c.confidence) ? c.confidence : "CONFIRMED",
      spoilerLevel: isSpoilerLevel(c.spoilerLevel) ? c.spoilerLevel : "NONE",
    }));

  const focusMedia = mediaRows.find((m) => m.slug === focusSlug) ?? mediaRows[0];
  const roadmap = focusMedia ? await computeRoadmap(universe.id, focusMedia.id) : [];

  const payload: UniverseGraphDTO = {
    universe: {
      id: universe.id,
      slug: universe.slug,
      name: universe.name,
      tagline: universe.tagline,
      description: universe.description,
      accent: universe.accent,
    },
    focusSlug,
    media,
    characters,
    connections,
    roadmap,
  };

  return NextResponse.json(payload, {
    headers: { "Cache-Control": "public, max-age=300" },
  });
}
