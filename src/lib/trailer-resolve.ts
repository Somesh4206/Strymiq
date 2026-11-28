/**
 * Server-side trailer resolver.
 *
 * TVMaze (our metadata source) has no trailer links, so Strymiq resolves a
 * trailer video for a show name and returns an embeddable video id that the
 * client plays INSIDE the app dialog — the viewer never gets sent off-site.
 *
 * How it works:
 *   - fetches YouTube's public search results page for "<query> official
 *     trailer" (server-side, 6s timeout, ordinary browser User-Agent);
 *   - parses the page's embedded ytInitialData JSON (no scraping of video
 *     streams — only the id of the first organic result is kept);
 *   - the client then plays that video through YouTube's official
 *     privacy-enhanced embed player inside the Strymiq dialog.
 *
 * Failures are always soft: the modal shows an in-platform "trailer not
 * available" state and never redirects anywhere.
 *
 * Only ever invoked from Next.js route handlers — never from the browser.
 */

import { get as httpsGet } from "node:https";
import type { IncomingMessage } from "node:http";
import { gunzipSync } from "node:zlib";

const SEARCH_URL = "https://www.youtube.com/results";
const TIMEOUT_MS = 6_000;
const MAX_HTML_BYTES = 6 * 1024 * 1024;
const CACHE_TTL_MS = 30 * 60_000;
const MAX_CACHE_ENTRIES = 300;

export interface ResolvedTrailer {
  /** 11-char YouTube video id (embeddable). */
  videoId: string;
  /** Best-effort result title (shown above the player). */
  title: string;
}

interface CacheEntry {
  ts: number;
  value: ResolvedTrailer | null;
}

const cache = new Map<string, CacheEntry>();

function cacheKey(query: string): string {
  return query.trim().toLowerCase();
}

function cacheGet(query: string): CacheEntry | null {
  const hit = cache.get(cacheKey(query));
  if (!hit) return null;
  if (Date.now() - hit.ts > CACHE_TTL_MS) {
    cache.delete(cacheKey(query));
    return null;
  }
  return hit;
}

function cacheSet(query: string, value: ResolvedTrailer | null): void {
  if (cache.size >= MAX_CACHE_ENTRIES) {
    // Drop the oldest quarter when full.
    const entries = [...cache.entries()].sort((a, b) => a[1].ts - b[1].ts);
    for (const [k] of entries.slice(0, Math.ceil(MAX_CACHE_ENTRIES / 4))) cache.delete(k);
  }
  cache.set(cacheKey(query), { ts: Date.now(), value });
}

/* ---------------- upstream fetch ---------------- */

function fetchHtml(url: string): Promise<{ status: number; body: string }> {
  return new Promise((resolve, reject) => {
    const req = httpsGet(
      url,
      {
        timeout: TIMEOUT_MS,
        headers: {
          // A plain browser UA keeps the public HTML page (no consent wall).
          "User-Agent":
            "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36",
          "Accept-Language": "en-US,en;q=0.9",
        },
      },
      (res: IncomingMessage) => {
        const status = res.statusCode ?? 0;
        const chunks: Buffer[] = [];
        let bytes = 0;
        res.on("data", (chunk: Buffer) => {
          bytes += chunk.length;
          if (bytes > MAX_HTML_BYTES) {
            req.destroy();
            reject(new Error("Upstream response too large."));
            return;
          }
          chunks.push(chunk);
        });
        res.on("end", () => {
          let body = Buffer.concat(chunks);
          if ((res.headers["content-encoding"] ?? "") === "gzip") {
            try {
              body = gunzipSync(body);
            } catch {
              /* serve as-is; parse will fail softly */
            }
          }
          resolve({ status, body: body.toString("utf8") });
        });
        res.on("error", reject);
      },
    );
    req.on("timeout", () => {
      req.destroy();
      reject(new Error("Upstream timed out."));
    });
    req.on("error", reject);
  });
}

/* ---------------- ytInitialData parsing ---------------- */

/** Extract the ytInitialData JSON object from a search-results page. */
function extractInitialData(html: string): Record<string, unknown> | null {
  const marker = html.indexOf("ytInitialData");
  if (marker === -1) return null;
  const start = html.indexOf("{", marker);
  if (start === -1) return null;
  // The serialized JSON never contains a literal "</script>", so the next
  // closing script tag bounds the value.
  const end = html.indexOf("</script>", start);
  if (end === -1) return null;
  const raw = html.slice(start, end).trim().replace(/;\s*$/, "");
  try {
    const parsed = JSON.parse(raw) as unknown;
    return parsed && typeof parsed === "object" ? (parsed as Record<string, unknown>) : null;
  } catch {
    return null;
  }
}

/**
 * Depth-first search for the first object stored under `rendererKey` that
 * also carries a videoId — i.e. the first organic videoRenderer result.
 * (Ad rows use different renderer names and are skipped naturally.)
 */
function findFirstVideoRenderer(node: unknown): { videoId?: unknown } | null {
  if (Array.isArray(node)) {
    for (const item of node) {
      const found = findFirstVideoRenderer(item);
      if (found) return found;
    }
    return null;
  }
  if (node && typeof node === "object") {
    for (const [key, value] of Object.entries(node as Record<string, unknown>)) {
      if (
        key === "videoRenderer" &&
        value &&
        typeof value === "object" &&
        "videoId" in (value as Record<string, unknown>)
      ) {
        return value as { videoId?: unknown };
      }
      const found = findFirstVideoRenderer(value);
      if (found) return found;
    }
  }
  return null;
}

function readTitle(renderer: Record<string, unknown>): string {
  const title = renderer.title as Record<string, unknown> | undefined;
  const runs = title?.runs as Array<{ text?: unknown }> | undefined;
  const text = runs?.[0]?.text;
  return typeof text === "string" ? text : "";
}

/**
 * Resolve the trailer video for a show/movie query.
 * Returns null when no organic result could be extracted (soft failure).
 */
export async function resolveTrailer(query: string): Promise<ResolvedTrailer | null> {
  const cleaned = query.trim().replace(/\s+/g, " ");
  if (!cleaned || cleaned.length > 100) return null;

  const cached = cacheGet(cleaned);
  if (cached) return cached.value;

  const searchQuery = `${cleaned} official trailer`;
  const url = `${SEARCH_URL}?search_query=${encodeURIComponent(searchQuery)}&sp=EgIQAQ%253D`;
  let value: ResolvedTrailer | null = null;
  try {
    const { status, body } = await fetchHtml(url);
    if (status === 200) {
      const data = extractInitialData(body);
      const renderer = data ? findFirstVideoRenderer(data) : null;
      const videoId = renderer?.videoId;
      if (typeof videoId === "string" && /^[A-Za-z0-9_-]{11}$/.test(videoId)) {
        value = {
          videoId,
          title: renderer ? readTitle(renderer as Record<string, unknown>) : "",
        };
      }
    }
  } catch {
    value = null; // timeout / network issue — soft failure
  }
  cacheSet(cleaned, value);
  return value;
}
