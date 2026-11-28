/**
 * Personal calendar feed (iCal) for the signed-in user's watchlist.
 *
 * Served at /api/feed/ical?token=… — authenticated by a per-user secret
 * token (User.feedToken) so calendar apps can subscribe without a browser
 * session. Events cover episodes airing from yesterday to +45 days for
 * every tracked show (up to sane caps), sourced from the same cached
 * TVMaze episode data the app already uses.
 *
 * Only ever invoked from Next.js route handlers.
 */

import { randomBytes } from "node:crypto";
import { db } from "@/lib/db";
import { tvmazeFetch } from "@/lib/tvmaze-server";

const PAST_WINDOW_DAYS = 1;
const FUTURE_WINDOW_DAYS = 45;
const MAX_FEED_SHOWS = 80;
const MAX_FEED_EVENTS = 500;
const DAY_MS = 24 * 60 * 60 * 1000;

/* ------------------------- tokens ------------------------- */

export async function mintFeedToken(userId: string): Promise<string> {
  const user = await db.user.findUnique({ where: { id: userId }, select: { feedToken: true } });
  if (user?.feedToken) return user.feedToken;
  return rotateFeedToken(userId);
}

export async function rotateFeedToken(userId: string): Promise<string> {
  const token = randomBytes(20).toString("hex");
  await db.user.update({ where: { id: userId }, data: { feedToken: token } });
  return token;
}

export async function userIdForFeedToken(token: string): Promise<string | null> {
  if (!/^[0-9a-f]{20,64}$/.test(token)) return null;
  const user = await db.user.findFirst({ where: { feedToken: token }, select: { id: true } });
  return user?.id ?? null;
}

/* ------------------------- iCal assembly ------------------------- */

/** Escape a text value per RFC 5545 (backslash, semicolon, comma, newlines). */
function icsEscape(value: string): string {
  return value
    .replace(/\\/g, "\\\\")
    .replace(/;/g, "\\;")
    .replace(/,/g, "\\,")
    .replace(/\r\n/g, "\\n")
    .replace(/[\r\n]/g, "\\n");
}

function utcStamp(now = new Date()): string {
  return now.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
}

interface FeedEpisode {
  id?: number;
  name?: string | null;
  season?: number | null;
  number?: number | null;
  airdate?: string | null;
}

function buildEvent(
  showId: number,
  showName: string,
  ep: FeedEpisode,
  stamp: string,
): string {
  const date = String(ep.airdate ?? "").replace(/-/g, "");
  const number = String(ep.number ?? 0).padStart(2, "0");
  const title = ep.name ? ` — ${ep.name}` : "";
  const summary = `${showName} ${ep.season}×${number}${title}`;
  return [
    "BEGIN:VEVENT",
    `UID:strymiq-${showId}-s${ep.season}e${ep.number}@stry`,
    `DTSTAMP:${stamp}`,
    `DTSTART;VALUE=DATE:${date}`,
    `DTEND;VALUE=DATE:${date}`,
    `SUMMARY:${icsEscape(summary)}`,
    `DESCRIPTION:${icsEscape(`Tracked on Strymiq — ${showName}`)}`,
    "END:VEVENT",
  ].join("\r\n");
}

/**
 * Builds the .ics body for a user's watchlist. Returns null only when the
 * user tracks nothing; a valid (empty) calendar is returned otherwise so
 * calendar clients never break.
 */
export async function buildWatchlistIcs(userId: string): Promise<string | null> {
  const items = await db.watchlistItem.findMany({
    where: { userId },
    orderBy: { updatedAt: "desc" },
    take: MAX_FEED_SHOWS,
    select: { showId: true, showJson: true },
  });
  if (!items.length) return null;

  const now = Date.now();
  const pastCut = now - PAST_WINDOW_DAYS * DAY_MS;
  const futureCut = now + FUTURE_WINDOW_DAYS * DAY_MS;
  const stamp = utcStamp();
  const events: string[] = [];

  for (const item of items) {
    if (events.length >= MAX_FEED_EVENTS) break;

    let showName = `Show ${item.showId}`;
    try {
      const snap = JSON.parse(item.showJson || "{}") as { name?: unknown };
      if (typeof snap.name === "string" && snap.name) showName = snap.name;
    } catch {
      /* fall back to the id-based label */
    }

    try {
      const { body } = await tvmazeFetch({
        path: `shows/${item.showId}/episodes`,
        params: new URLSearchParams(),
      });
      const episodes = JSON.parse(body) as FeedEpisode[];
      if (!Array.isArray(episodes)) continue;

      for (const ep of episodes) {
        if (events.length >= MAX_FEED_EVENTS) break;
        if (ep.season == null || ep.number == null || !ep.airdate) continue;
        const airTs = Date.parse(`${ep.airdate}T00:00:00Z`);
        if (!Number.isFinite(airTs) || airTs < pastCut || airTs > futureCut) continue;
        events.push(buildEvent(item.showId, showName, ep, stamp));
      }
    } catch {
      /* a failing show never breaks the whole feed */
    }
  }

  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Strymiq//Watchlist Feed//EN",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    `X-WR-CALNAME:${icsEscape("Strymiq — airing soon")}`,
    `X-WR-CALDESC:${icsEscape("Episodes of shows on your Strymiq watchlist")}`,
    "X-PUBLISHED-TTL:PT12H",
    ...events,
    "END:VCALENDAR",
  ].join("\r\n");
}
