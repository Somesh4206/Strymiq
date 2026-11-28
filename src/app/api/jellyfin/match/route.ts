import { NextRequest, NextResponse } from "next/server";
import { clientKey, rateLimit } from "@/lib/rate-limit";
import {
  buildStreamUrl,
  fetchEpisodeIndex,
  getJellyfinConfig,
  matchEpisodeInIndex,
} from "@/lib/jellyfin";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * GET /api/jellyfin/match?show=<title>&season=<n>&episode=<n>
 *
 * Resolves a TVMaze show + season + episode number against the connected
 * Jellyfin library and returns the direct static stream URL when a match
 * exists. Guests may play — the source is the operator's own library.
 *
 * The response always answers HTTP 200 with a structured result so the UI can
 * branch cleanly:
 *   { found: false, reason: "not-configured" | "not-found" | "unreachable" }
 *   { found: true,  streamUrl, itemId, itemTitle, seriesName }
 *
 * Stream URLs embed the operator's Jellyfin API key (that is how Jellyfin's
 * direct `static=true` playback works) — responses are always no-store and
 * rate-limited.
 */

const NO_STORE = { "Cache-Control": "no-store" } as const;

function intParam(value: string | null, min: number, max: number): number | null {
  const n = Number(value);
  if (!Number.isInteger(n) || n < min || n > max) return null;
  return n;
}

export async function GET(req: NextRequest) {
  if (!rateLimit(clientKey(req, "jellyfin-match"), 120)) {
    return NextResponse.json({ found: false, reason: "rate-limited" }, { status: 429, headers: NO_STORE });
  }

  const params = req.nextUrl.searchParams;
  const show = (params.get("show") ?? "").trim();
  const season = intParam(params.get("season"), 0, 100);
  const episode = intParam(params.get("episode"), 1, 5000);

  if (!show || show.length > 200 || season === null || episode === null) {
    return NextResponse.json(
      { found: false, reason: "not-found", message: "Invalid show, season, or episode." },
      { status: 200, headers: NO_STORE },
    );
  }

  const config = await getJellyfinConfig();
  if (!config) {
    return NextResponse.json({ found: false, reason: "not-configured" }, { headers: NO_STORE });
  }

  let match;
  try {
    const { items } = await fetchEpisodeIndex(config);
    match = matchEpisodeInIndex(items, show, season, episode);
  } catch (err) {
    const message = err instanceof Error ? err.message : "The Jellyfin server could not be reached.";
    return NextResponse.json(
      { found: false, reason: "unreachable", message },
      { headers: NO_STORE },
    );
  }

  if (!match) {
    return NextResponse.json(
      { found: false, reason: "not-found" },
      { headers: NO_STORE },
    );
  }

  return NextResponse.json(
    {
      found: true,
      streamUrl: buildStreamUrl(config, match.itemId),
      itemId: match.itemId,
      itemTitle: match.name,
      seriesName: match.seriesName,
    },
    { headers: NO_STORE },
  );
}
