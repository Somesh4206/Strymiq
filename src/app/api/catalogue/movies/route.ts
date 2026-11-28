import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { toMovieSummary } from "@/lib/catalogue-dto";
import { clientKey, rateLimit } from "@/lib/rate-limit";
import { APPROVED_RIGHTS, MEDIA_KIND } from "@/lib/video-rights";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * GET /api/catalogue/movies?q=<title filter>
 *
 * The public movie catalogue — only items whose MediaRights record is
 * approved (PUBLIC_DOMAIN_VERIFIED / LICENSED / AUTHORIZED). PENDING_REVIEW
 * and REJECTED items are never listed. Public, short-lived caching is fine —
 * this is not personalized data.
 */
export async function GET(req: NextRequest) {
  if (!rateLimit(clientKey(req, "movies"), 60)) {
    return NextResponse.json({ error: "Too many requests." }, { status: 429 });
  }

  const q = req.nextUrl.searchParams.get("q")?.trim() ?? "";
  const needle = q.toLowerCase();

  const rows = await db.mediaItem.findMany({
    where: { kind: MEDIA_KIND.MOVIE, rights: { status: { in: [...APPROVED_RIGHTS] } } },
    orderBy: [{ releaseYear: "desc" }, { title: "asc" }],
    include: {
      rights: true,
      videoAssets: { orderBy: [{ isPrimary: "desc" }, { createdAt: "asc" }] },
    },
    take: 200,
  });

  // SQLite has no case-insensitive `contains` mode — filter in memory.
  const movies = rows
    .filter((m) => !needle || m.title.toLowerCase().includes(needle))
    .map(toMovieSummary);

  return NextResponse.json(
    { movies },
    { headers: { "Cache-Control": "public, max-age=120" } },
  );
}
