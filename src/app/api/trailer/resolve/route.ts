import { NextRequest, NextResponse } from "next/server";
import { resolveTrailer } from "@/lib/trailer-resolve";
import { clientKey, rateLimit } from "@/lib/rate-limit";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * GET /api/trailer/resolve?q=<show name>
 *
 * Resolves an embeddable trailer video id for a show so the client can play
 * it INSIDE the Strymiq trailer dialog (no redirect, no navigation away).
 * Results come from YouTube's public search page, are cached server-side
 * for 30 minutes, and failures degrade to an in-platform "not available"
 * state — never to an external link.
 */
export async function GET(req: NextRequest) {
  if (!rateLimit(clientKey(req, "trailer"), 30)) {
    return NextResponse.json({ error: "Too many trailer requests." }, { status: 429 });
  }

  const q = req.nextUrl.searchParams.get("q")?.trim() ?? "";
  if (!q || q.length > 100) {
    return NextResponse.json({ error: "A show name is required (max 100 chars)." }, { status: 400 });
  }

  const resolved = await resolveTrailer(q);
  if (!resolved) {
    return NextResponse.json(
      { error: "No trailer could be resolved for this title right now." },
      { status: 404 },
    );
  }
  return NextResponse.json(
    {
      provider: "youtube",
      videoId: resolved.videoId,
      title: resolved.title,
    },
    { headers: { "Cache-Control": "no-store" } },
  );
}
