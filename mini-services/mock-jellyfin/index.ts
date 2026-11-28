/**
 * Mock Jellyfin server — a tiny stand-in for a real Jellyfin instance so the
 * Strymiq streaming integration can be developed and verified end-to-end
 * without external infrastructure.
 *
 * Implements exactly the surface Strymiq uses:
 *   GET  /System/Info                              → server identity (key check)
 *   GET  /Items?Recursive=true&IncludeItemTypes=Episode
 *                                                  → episode index
 *   GET  /Videos/{itemId}/stream?static=true       → direct MP4 stream
 *                                                    (HTTP Range support)
 *
 * Auth accepts `api_key` in the query string (as Strymiq sends it) or the
 * X-Emby-Token header, mirroring real Jellyfin. Runs on port 3030 with
 * `bun --hot` for auto-restart during development.
 */

const PORT = 3030;
const API_KEY = "mockjellyfin003030strymiqdev";
const SAMPLE_FILE = new URL("./media/sample.mp4", import.meta.url).pathname;

interface MockEpisode {
  Id: string;
  Name: string;
  SeriesName: string;
  ParentIndexNumber: number; // season
  IndexNumber: number; // episode
  Type: "Episode";
}

/** Simulated library — titles deliberately match TVMaze show names. */
const EPISODES: MockEpisode[] = [
  { Id: "1001", Name: "Pilot", SeriesName: "Breaking Bad", ParentIndexNumber: 1, IndexNumber: 1, Type: "Episode" },
  { Id: "1002", Name: "Cat's in the Bag...", SeriesName: "Breaking Bad", ParentIndexNumber: 1, IndexNumber: 2, Type: "Episode" },
  { Id: "1003", Name: "...And the Bag's in the River", SeriesName: "Breaking Bad", ParentIndexNumber: 1, IndexNumber: 3, Type: "Episode" },
  { Id: "1101", Name: "Winter Is Coming", SeriesName: "Game of Thrones", ParentIndexNumber: 1, IndexNumber: 1, Type: "Episode" },
  { Id: "1102", Name: "The Kingsroad", SeriesName: "Game of Thrones", ParentIndexNumber: 1, IndexNumber: 2, Type: "Episode" },
  { Id: "1201", Name: "A Study in Pink", SeriesName: "Sherlock", ParentIndexNumber: 1, IndexNumber: 1, Type: "Episode" },
];

const CORS_HEADERS: Record<string, string> = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, HEAD, OPTIONS",
  "Access-Control-Allow-Headers": "Range, X-Emby-Token, Accept",
  "Access-Control-Expose-Headers": "Content-Range, Accept-Ranges, Content-Length",
};

function json(body: unknown, status = 200, extra: Record<string, string> = {}): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json", ...CORS_HEADERS, ...extra },
  });
}

function authorized(req: Request, url: URL): boolean {
  const key = url.searchParams.get("api_key") ?? req.headers.get("x-emby-token") ?? "";
  return key === API_KEY;
}

async function serveVideo(req: Request, itemId: string): Promise<Response> {
  const file = Bun.file(SAMPLE_FILE);
  const size = file.size;
  const baseHeaders: Record<string, string> = {
    "Content-Type": "video/mp4",
    "Accept-Ranges": "bytes",
    "Cache-Control": "no-store",
    ...CORS_HEADERS,
  };

  if (req.method === "HEAD") {
    return new Response(null, { status: 200, headers: { ...baseHeaders, "Content-Length": String(size) } });
  }

  const rangeHeader = req.headers.get("range");
  if (!rangeHeader) {
    return new Response(file, { status: 200, headers: { ...baseHeaders, "Content-Length": String(size) } });
  }

  const match = /^bytes=(\d*)-(\d*)$/.exec(rangeHeader.trim());
  if (!match) {
    return new Response(null, {
      status: 416,
      headers: { ...baseHeaders, "Content-Range": `bytes */${size}` },
    });
  }
  const start = match[1] === "" ? 0 : Number(match[1]);
  const end = match[2] === "" ? size - 1 : Number(match[2]);
  if (Number.isNaN(start) || Number.isNaN(end) || start > end || start >= size) {
    return new Response(null, {
      status: 416,
      headers: { ...baseHeaders, "Content-Range": `bytes */${size}` },
    });
  }
  const clampedEnd = Math.min(end, size - 1);
  const chunk = file.slice(start, clampedEnd + 1);
  return new Response(chunk, {
    status: 206,
    headers: {
      ...baseHeaders,
      "Content-Length": String(clampedEnd - start + 1),
      "Content-Range": `bytes ${start}-${clampedEnd}/${size}`,
    },
  });
}

const server = Bun.serve({
  port: PORT,
  idleTimeout: 30,
  async fetch(req: Request): Promise<Response> {
    const url = new URL(req.url);
    const path = url.pathname;

    if (req.method === "OPTIONS") {
      return new Response(null, { status: 204, headers: CORS_HEADERS });
    }

    if (path === "/System/Info" || path === "/System/Info/Public") {
      if (!authorized(req, url)) {
        return json({ error: "Unauthorized: invalid API key." }, 401);
      }
      return json({
        ServerName: "Mock Jellyfin (Strymiq dev)",
        Version: "10.9.11",
        Id: "mock-jellyfin-001",
        OperatingSystem: "Linux",
        HasUpdateAvailable: false,
      });
    }

    if (path === "/Items") {
      if (!authorized(req, url)) {
        return json({ error: "Unauthorized: invalid API key." }, 401);
      }
      return json({ Items: EPISODES, TotalRecordCount: EPISODES.length, StartIndex: 0 });
    }

    const streamMatch = /^\/Videos\/([^/]+)\/stream$/.exec(path);
    if (streamMatch) {
      if (!authorized(req, url)) {
        return json({ error: "Unauthorized: invalid API key." }, 401);
      }
      const itemId = decodeURIComponent(streamMatch[1]);
      if (!EPISODES.some((e) => e.Id === itemId)) {
        return json({ error: `Item ${itemId} not found.` }, 404);
      }
      return serveVideo(req, itemId);
    }

    // Real Jellyfin answers 404 JSON for unknown paths.
    return json({ error: "Not found" }, 404);
  },
});

console.log(`[mock-jellyfin] listening on http://localhost:${server.port} (${EPISODES.length} episodes)`);
