import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { toMovieDetails } from "@/lib/catalogue-dto";
import { clientKey, rateLimit } from "@/lib/rate-limit";
import { isPublishable, MEDIA_KIND } from "@/lib/video-rights";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const ID_PATTERN = /^[A-Za-z0-9_-]{8,64}$/;

/**
 * GET /api/catalogue/movies/[id]
 *
 * Full details for one movie with approved rights. Non-approved or
non-MOVIE
 * ids return 404 (indistinguishable from missing, so pending/rejected
state
 * is never leaked). Public and short-cacheable — not personalized.
 */
export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  if (!rateLimit(clientKey(req, "movie"), 120)) {
    return NextResponse.json({ error: "Too many requests." }, { status: 429 });
  }

  const { id } = await params;
  if (!ID_PATTERN.test(id)) {
    return NextResponse.json({ error: "Movie not found." }, { status: 404 });
  }

  const media = await db.mediaItem.findUnique({
    where: { id },
    include: {
      rights: true,
      videoAssets: { orderBy: [{ isPrimary: "desc" }, { createdAt: "asc" }] },
    },
  });

  if (!media || media.kind !== MEDIA_KIND.MOVIE || !isPublishable(media.rights)) {
    return NextResponse.json({ error: "Movie not found." }, { status: 404 });
  }

  return NextResponse.json(toMovieDetails(media), {
    headers: { "Cache-Control": "public, max-age=120" },
  });
}
