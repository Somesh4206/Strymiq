import { NextRequest, NextResponse } from "next/server";
import { clientKey, rateLimit } from "@/lib/rate-limit";
import { buildWatchlistIcs, userIdForFeedToken } from "@/lib/calendar-feed";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * GET /api/feed/ical?token=… — the personal iCal subscription endpoint.
 *
 * No session: calendar apps authenticate with the per-user feed token.
 * Emits episodes airing yesterday → +45 days for every tracked show.
 * A user with an empty watchlist still gets a valid (empty) calendar so
 * clients never choke.
 */

const EMPTY_ICS = [
  "BEGIN:VCALENDAR",
  "VERSION:2.0",
  "PRODID:-//Strymiq//Watchlist Feed//EN",
  "CALSCALE:GREGORIAN",
  "METHOD:PUBLISH",
  "X-WR-CALNAME:Strymiq — airing soon",
  "X-WR-CALDESC:Episodes of shows on your Strymiq watchlist",
  "END:VCALENDAR",
].join("\r\n");

export async function GET(req: NextRequest) {
  // Calendar clients poll regularly — allow a reasonable cadence.
  if (!rateLimit(clientKey(req, "feed-ical"), 30)) {
    return new NextResponse("Too many requests.", { status: 429 });
  }

  const token = (req.nextUrl.searchParams.get("token") ?? "").trim();
  if (!token) {
    return new NextResponse("Missing feed token.", { status: 400 });
  }

  const userId = await userIdForFeedToken(token);
  if (!userId) {
    return new NextResponse("Unknown or revoked feed token.", { status: 404 });
  }

  const ics = (await buildWatchlistIcs(userId)) ?? EMPTY_ICS;

  return new NextResponse(ics, {
    status: 200,
    headers: {
      "Content-Type": "text/calendar; charset=utf-8",
      "Content-Disposition": 'inline; filename="strymiq.ics"',
      // Upstream episode data is cached 55 min server-side; a short
      // client-side freshness window keeps subscribers in sync.
      "Cache-Control": "private, max-age=600",
    },
  });
}
