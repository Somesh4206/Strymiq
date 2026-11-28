import { NextRequest, NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth-server";
import { clientKey, rateLimit } from "@/lib/rate-limit";
import { mintFeedToken, rotateFeedToken } from "@/lib/calendar-feed";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * Personal calendar-feed token management.
 *   GET  /api/feed  → { token, path } (mints a token on first use)
 *   POST /api/feed  → rotate the token (old URL stops working)
 *
 * The absolute subscription URL is built client-side from
 * window.location.origin + path, so it stays correct behind the gateway.
 */

function payload(token: string) {
  return { token, path: `/api/feed/ical?token=${encodeURIComponent(token)}` };
}

export async function GET() {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Sign in first." }, { status: 401 });

  const token = await mintFeedToken(user.id);
  return NextResponse.json(payload(token));
}

export async function POST(req: NextRequest) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Sign in first." }, { status: 401 });

  if (!rateLimit(clientKey(req, "feed-rotate"), 10)) {
    return NextResponse.json({ error: "Too many rotations. Try again in a minute." }, { status: 429 });
  }

  const token = await rotateFeedToken(user.id);
  return NextResponse.json(payload(token));
}
