/*
 * Strymiq service worker — a deliberately conservative offline shell.
 *
 * - Navigations (the SPA document) and /api requests: network-first.
 *   Nothing authenticated is served from cache.
 * - Playback is NEVER handled by this worker: /api/playback responses
 *   (short-lived signed tokens, per-user resume data), Jellyfin episode
 *   streams (gateway-relative /Videos/… URLs), and cross-origin
 *   Cloudflare Stream manifests (customer-*.cloudflarestream.com) are
 *   bypassed entirely so no cache layer can ever hold them.
 * - TVMaze artwork (static.tvmaze.com): cache-first with a 24h expiry —
 *   images are public, immutable CDN assets.
 * - The app shell is precached on install so the PWA opens instantly
 *   when offline; data views then fall back to the bundled snapshot.
 */

const VERSION = "strymiq-v5";
const SHELL_CACHE = `${VERSION}-shell`;
const IMAGE_CACHE = `${VERSION}-images`;
const IMAGE_TTL_MS = 24 * 60 * 60 * 1000;

const SHELL_ASSETS = ["/", "/logo.svg", "/logo-wordmark.svg", "/icons/icon-192.png", "/icons/icon-512.png", "/manifest.webmanifest"];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(SHELL_CACHE).then((cache) =>
      Promise.allSettled(SHELL_ASSETS.map((asset) => cache.add(asset))),
    ).then(() => self.skipWaiting()),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys();
      await Promise.all(
        keys.filter((key) => !key.startsWith(VERSION)).map((key) => caches.delete(key)),
      );
      await self.clients.claim();
    })(),
  );
});

self.addEventListener("message", (event) => {
  if (event.data === "SKIP_WAITING") self.skipWaiting();
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;

  const url = new URL(request.url);

  // HARD RULE — playback authorization, per-user progress, and direct
  // Jellyfin episode streams bypass the service worker completely: no
  // fetch interception, no cache read, no cache write. Covers provider
  // tokens, personal progress, and stream URLs embedding the operator key.
  // (Local dev HLS packs under /hls/ ARE cacheable media files, not auth.)
  if (
    url.origin === self.location.origin &&
    (url.pathname.startsWith("/api/playback") || url.pathname.startsWith("/Videos/"))
  ) {
    return;
  }

  // TVMaze artwork: cache-first with TTL (public, immutable posters).
  if (url.hostname === "static.tvmaze.com" || url.hostname.endsWith(".tvmaze.com")) {
    if (url.pathname.startsWith("/uploads/images")) {
      event.respondWith(imageStrategy(request));
      return;
    }
  }

  // Same-origin navigations & API: always network-first (fresh + safe).
  if (url.origin === self.location.origin) {
    if (request.mode === "navigate" || url.pathname.startsWith("/api/")) {
      event.respondWith(
        fetch(request).catch(() =>
          caches.match(request.mode === "navigate" ? "/" : request).then(
            (cached) => cached || new Response(JSON.stringify({ error: "Offline" }), {
              status: 503,
              headers: { "Content-Type": "application/json" },
            }),
          ),
        ),
      );
    }
    return;
  }
});

async function imageStrategy(request) {
  const cache = await caches.open(IMAGE_CACHE);
  const hit = await cache.match(request);
  if (hit) {
    // Refresh in the background when the cached copy ages out.
    const cachedAt = Number(hit.headers.get("x-cached-at") || 0);
    if (Date.now() - cachedAt < IMAGE_TTL_MS) return hit;
  }

  try {
    const fresh = await fetch(request);
    if (fresh.ok) {
      const headers = new Headers(fresh.headers);
      headers.set("x-cached-at", String(Date.now()));
      cache.put(request, fresh.clone().type === "opaque" ? fresh : new Response(fresh.body, { headers }));
    }
    return fresh;
  } catch (err) {
    if (hit) return hit;
    throw err;
  }
}
