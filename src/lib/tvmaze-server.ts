/**
 * Server-side TVMaze client.
 *
 * - Strict path allowlist (blocks SSRF / arbitrary upstream calls)
 * - In-memory cache honoring TVMaze's 60-minute guidance (55 min TTL)
 * - Automatic retry with exponential backoff on HTTP 429 / 5xx / network errors
 * - 12s upstream timeout via node:https (no undici dependency quirks)
 * - Request deduplication for concurrent identical calls
 *
 * Only ever invoked from Next.js route handlers — never from the browser.
 */

import { get as httpsGet } from "node:https";
import type { IncomingHttpHeaders } from "node:http";
import { TVMAZE_CACHE_TTL_MS } from "@/lib/constants";

const TVMAZE_BASE = "https://api.tvmaze.com";

/** Allowed upstream path patterns (TVMaze REST). */
const ALLOWED_PATHS: RegExp[] = [
  /^shows$/, // catalogue pages (?page=N)
  /^shows\/\d+$/, // single show (+ embeds)
  /^shows\/\d+\/(episodes|seasons|cast|crew|images|akas)$/,
  /^search\/(shows|people)$/, // ?q=
  /^schedule$/, // today / country / date filters
  /^schedule\/web$/,
  /^updates\/shows$/,
];

const ALLOWED_PARAMS = new Set(["q", "page", "country", "date", "embed", "embed[]"]);
const MAX_BODY_BYTES = 30 * 1024 * 1024;

interface CacheEntry {
  ts: number;
  body: string;
}

const cache = new Map<string, CacheEntry>();
const MAX_CACHE_ENTRIES = 400;
const inflight = new Map<string, Promise<UpstreamResponse>>();

function cacheKey(path: string, params: URLSearchParams): string {
  const sorted = [...params.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([k, v]) => `${k}=${v}`);
  return `${path}?${sorted.join("&")}`;
}

function cacheGet(key: string, ttlMs: number): CacheEntry | null {
  const hit = cache.get(key);
  if (!hit) return null;
  if (Date.now() - hit.ts > ttlMs) {
    cache.delete(key);
    return null;
  }
  return hit;
}

function cacheSet(key: string, body: string): void {
  if (cache.size >= MAX_CACHE_ENTRIES) {
    // Drop the oldest ~25% when the cache fills up.
    const entries = [...cache.entries()].sort((a, b) => a[1].ts - b[1].ts);
    for (const [k] of entries.slice(0, Math.ceil(MAX_CACHE_ENTRIES / 4))) cache.delete(k);
  }
  cache.set(key, { ts: Date.now(), body });
}

export class TvmazeError extends Error {
  status: number;
  offline: boolean;

  constructor(message: string, status = 502, offline = false) {
    super(message);
    this.name = "TvmazeError";
    this.status = status;
    this.offline = offline;
  }
}

export interface TvmazeFetchOptions {
  path: string;
  params: URLSearchParams;
  /** Cache TTL override (ms); 0 disables caching. */
  ttlMs?: number;
  /** Upstream timeout in ms. */
  timeoutMs?: number;
}

interface UpstreamResponse {
  status: number;
  headers: IncomingHttpHeaders;
  body: string;
}

function requestUpstream(url: string, timeoutMs: number): Promise<UpstreamResponse> {
  return new Promise((resolve, reject) => {
    const req = httpsGet(
      url,
      {
        headers: {
          Accept: "application/json",
          "User-Agent": "Strymiq/1.0 (legal TV discovery; https://www.tvmaze.com/api)",
        },
        timeout: timeoutMs,
      },
      (res) => {
        const chunks: Buffer[] = [];
        let size = 0;
        res.on("data", (chunk: Buffer) => {
          size += chunk.length;
          if (size > MAX_BODY_BYTES) {
            req.destroy(new TvmazeError("Upstream response too large", 502));
            return;
          }
          chunks.push(chunk);
        });
        res.on("end", () => {
          resolve({
            status: res.statusCode ?? 0,
            headers: res.headers,
            body: Buffer.concat(chunks).toString("utf-8"),
          });
        });
        res.on("error", (err) => reject(err));
      },
    );
    req.on("timeout", () => req.destroy(new TvmazeError("Upstream timeout", 503, true)));
    req.on("error", (err) => reject(err));
  });
}

export async function tvmazeFetch({
  path,
  params,
  ttlMs = TVMAZE_CACHE_TTL_MS,
  timeoutMs = 12_000,
}: TvmazeFetchOptions): Promise<{ body: string; cached: boolean }> {
  if (!ALLOWED_PATHS.some((re) => re.test(path))) {
    throw new TvmazeError(`Blocked TVMaze path: ${path}`, 400);
  }

  // Only forward allowlisted params, preserving repeated `embed` values.
  const forward = new URLSearchParams();
  for (const [key, value] of params.entries()) {
    if (ALLOWED_PARAMS.has(key)) forward.append(key, value);
  }

  const key = cacheKey(path, forward);
  const hit = ttlMs > 0 ? cacheGet(key, ttlMs) : null;
  if (hit) return { body: hit.body, cached: true };

  const pending = inflight.get(key);
  if (pending) return { body: (await pending).body, cached: false };

  const url = `${TVMAZE_BASE}/${path}${forward.toString() ? `?${forward.toString()}` : ""}`;
  const request = fetchTvmazeWithRetry(url, timeoutMs);
  inflight.set(key, request);
  try {
    const res = await request;
    if (res.status >= 200 && res.status < 300 && ttlMs > 0) cacheSet(key, res.body);
    return { body: res.body, cached: false };
  } finally {
    inflight.delete(key);
  }
}

async function fetchTvmazeWithRetry(url: string, timeoutMs: number): Promise<UpstreamResponse> {
  const backoffs = [600, 1400, 2800];

  for (let attempt = 0; attempt <= backoffs.length; attempt++) {
    let res: UpstreamResponse;
    try {
      res = await requestUpstream(url, timeoutMs);
    } catch (err) {
      if (err instanceof TvmazeError && err.status === 502) throw err; // body too large — do not retry
      if (attempt < backoffs.length) {
        await sleep(backoffs[attempt] + Math.random() * 250);
        continue;
      }
      const reason = err instanceof Error ? err.message : "network error";
      const timedOut = /timeout|abort/i.test(reason);
      throw new TvmazeError(
        `TVMaze is unreachable (${timedOut ? "timeout" : "network error"})`,
        503,
        true,
      );
    }

    if (res.status === 429 && attempt < backoffs.length) {
      // Rate limited — wait, then retry (respect Retry-After when present).
      const retryAfter = Number(res.headers["retry-after"]);
      const wait =
        Number.isFinite(retryAfter) && retryAfter > 0
          ? retryAfter * 1000
          : backoffs[attempt] + Math.random() * 250;
      await sleep(Math.min(wait, 5000));
      continue;
    }

    if (res.status >= 500 && attempt < backoffs.length) {
      await sleep(backoffs[attempt] + Math.random() * 250);
      continue;
    }

    if (res.status === 404) {
      throw new TvmazeError("TVMaze has no record for this request.", 404);
    }

    if (res.status < 200 || res.status >= 300) {
      throw new TvmazeError(`TVMaze responded ${res.status}.`, 502);
    }

    return res;
  }

  throw new TvmazeError("TVMaze request failed after retries.", 503, true);
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
