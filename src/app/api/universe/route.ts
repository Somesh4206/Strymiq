import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { clientKey, rateLimit } from "@/lib/rate-limit";
import type { UniverseSummary } from "@/lib/universe/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * GET /api/universe
 *
 * The Universe Explorer landing list — every curated story universe with
 * counts so the cards can show scale at a glance. Public data (editorial,
 * not personalized), so short public caching is fine.
 */
export async function GET(req: NextRequest) {
  if (!rateLimit(clientKey(req, "universe"), 120)) {
    return NextResponse.json({ error: "Too many requests." }, { status: 429 });
  }

  const universes = await db.universe.findMany({
    orderBy: { updatedAt: "desc" },
    include: {
      _count: {
        select: { media: true, characters: true, connections: true },
      },
      media: { select: { kind: true } },
    },
  });

  const payload: UniverseSummary[] = universes.map((u) => {
    const seriesCount = u.media.filter((m) => m.kind === "SERIES").length;
    return {
      id: u.id,
      slug: u.slug,
      name: u.name,
      tagline: u.tagline,
      description: u.description,
      accent: u.accent,
      focusSlug: u.focusSlug,
      mediaCount: u._count.media,
      seriesCount,
      movieCount: u._count.media - seriesCount,
      characterCount: u._count.characters,
      connectionCount: u._count.connections,
      updatedAt: u.updatedAt.toISOString(),
    };
  });

  return NextResponse.json(
    { universes: payload },
    { headers: { "Cache-Control": "public, max-age=120" } },
  );
}
