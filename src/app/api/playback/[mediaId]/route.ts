import { NextRequest, NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth-server";
import { authorizePlayback } from "@/lib/playback-auth";
import { clientKey, rateLimit } from "@/lib/rate-limit";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * GET /api/playback/[mediaId]?variant=main|trailer
 *
 * Validates that the media is rights-VERIFIED with a READY video asset and
 * returns playback info (HLS manifest URL, optionally signed + short-lived)
 * plus the caller's resume position when signed in. variant=trailer picks the
 * in-platform preview cut instead of the feature (identical rights checks).
 *
 * The mediaId references Strymiq's own database — a browser-supplied
 * provider UID is never accepted as authorization. Responses are always
 * no-store (tokens and personal progress must never be cached, including by
 * the PWA service worker).
 */
export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ mediaId: string }> },
) {
  if (!rateLimit(clientKey(req, "playback"), 120)) {
    return NextResponse.json({ error: "Too many playback requests." }, { status: 429 });
  }

  const { mediaId } = await params;
  const variant = req.nextUrl.searchParams.get("variant") === "trailer" ? "trailer" : "main";
  const user = await getSessionUser();
  const result = await authorizePlayback(mediaId, user, variant);

  if (!result.ok) {
    return NextResponse.json(
      { error: result.error },
      { status: result.status, headers: { "Cache-Control": "no-store" } },
    );
  }
  return NextResponse.json(result.body, { headers: { "Cache-Control": "no-store" } });
}
