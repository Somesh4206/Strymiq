/**
 * Server-side Jellyfin client — the "bring your own library" streaming engine.
 *
 * Strymiq keeps discovery metadata on TVMaze, but playable episode files live
 * on the operator's own Jellyfin server (e.g. exposed through a free
 * Cloudflare Tunnel). This module:
 *
 *   - resolves the connection (AppSetting rows in the database, falling back
 *     to JELLYFIN_BASE_URL / JELLYFIN_API_KEY server environment variables);
 *   - probes the server (/System/Info) to validate the API key;
 *   - mirrors the episode index (/Items?Recursive=true&IncludeItemTypes=Episode)
 *     in a short-lived in-memory cache;
 *   - matches a TVMaze show name + season + episode number to a Jellyfin item
 *     (normalized titles, so "The Big Bang Theory" ≈ "Big Bang Theory");
 *   - builds the direct static stream URL
 *     /Videos/{itemId}/stream?static=true&api_key=… (zero transcode).
 *
 * Localhost sources are rewritten to gateway-relative URLs
 * (/Videos/…?XTransformPort=<port>) so dev/mock playback flows through the
 * same origin instead of a cross-origin http URL.
 *
 * Only ever invoked from Next.js route handlers — never from the browser.
 */

import { db } from "@/lib/db";

const SETTING_BASE_URL = "jellyfin:baseUrl";
const SETTING_API_KEY = "jellyfin:apiKey";

const PROBE_TIMEOUT_MS = 8_000;
const INDEX_TTL_MS = 5 * 60_000;

export type JellyfinConfigSource = "database" | "environment";

export interface JellyfinConfig {
  baseUrl: string;
  apiKey: string;
  source: JellyfinConfigSource;
  /** Row updatedAt when sourced from the database (null for env). */
  savedAt: Date | null;
}

/** Raised for upstream Jellyfin failures (401 key, 5xx, timeout, …). */
export class JellyfinError extends Error {
  status: number;

  constructor(message: string, status = 502) {
    super(message);
    this.name = "JellyfinError";
    this.status = status;
  }
}

/* ------------------------------------------------------------------ config */

function stripTrailingSlashes(url: string): string {
  return url.replace(/\/+$/, "");
}

export function maskKey(key: string): string {
  if (key.length <= 6) return "••••••";
  return `${key.slice(0, 3)}••••${key.slice(-2)}`;
}

/** Origin + path only — never includes anything secret. */
export function safeBaseUrl(baseUrl: string): string {
  try {
    const u = new URL(baseUrl);
    return `${u.protocol}//${u.host}${u.pathname === "/" ? "" : u.pathname}`;
  } catch {
    return "invalid-url";
  }
}

export async function getJellyfinConfig(): Promise<JellyfinConfig | null> {
  try {
    const rows = await db.appSetting.findMany({
      where: { key: { in: [SETTING_BASE_URL, SETTING_API_KEY] } },
    });
    const map = new Map(rows.map((r) => [r.key, r.value.trim()]));
    const baseUrl = map.get(SETTING_BASE_URL) ?? "";
    const apiKey = map.get(SETTING_API_KEY) ?? "";
    if (baseUrl && apiKey) {
      const savedAt = rows.find((r) => r.key === SETTING_BASE_URL)?.updatedAt ?? null;
      return { baseUrl: stripTrailingSlashes(baseUrl), apiKey, source: "database", savedAt };
    }
  } catch {
    // Database unavailable (e.g. during early boot) — fall through to env.
  }
  const envBase = (process.env.JELLYFIN_BASE_URL ?? "").trim();
  const envKey = (process.env.JELLYFIN_API_KEY ?? "").trim();
  if (envBase && envKey) {
    return {
      baseUrl: stripTrailingSlashes(envBase),
      apiKey: envKey,
      source: "environment",
      savedAt: null,
    };
  }
  return null;
}

/**
 * Validates + normalizes a candidate base URL.
 * Returns a friendly error message, or null when the URL is acceptable.
 * http:// is only allowed for loopback hosts (browsers block mixed-content
 * video otherwise, and the preview gateway is https).
 */
export function validateBaseUrl(raw: string): string | null {
  let u: URL;
  try {
    u = new URL(raw.trim());
  } catch {
    return "Enter a valid URL, e.g. https://your-tunnel.trycloudflare.com";
  }
  if (u.protocol !== "https:" && u.protocol !== "http:") {
    return "Only http:// and https:// URLs are supported.";
  }
  if (u.username || u.password) {
    return "Don't embed credentials in the URL — use the API key field.";
  }
  if (!u.hostname) return "The URL is missing a host.";
  if (u.protocol === "http:" && !isLoopbackHost(u.hostname)) {
    return "Non-local servers must use https:// (browsers block HTTP video on secure pages).";
  }
  return null;
}

export function validateApiKey(raw: string): string | null {
  const key = raw.trim();
  if (key.length < 8 || key.length > 128) return "The API key looks wrong — Jellyfin keys are long hex strings.";
  if (/\s/.test(key)) return "The API key must not contain spaces.";
  return null;
}

/* ------------------------------------------------------------------ client */

interface UpstreamJsonOptions {
  path: string;
  params?: Record<string, string>;
}

async function jellyfinJson<T>(config: JellyfinConfig, opts: UpstreamJsonOptions): Promise<T> {
  const url = new URL(`${config.baseUrl}${opts.path}`);
  url.searchParams.set("api_key", config.apiKey);
  for (const [k, v] of Object.entries(opts.params ?? {})) url.searchParams.set(k, v);

  let res: Response;
  try {
    res = await fetch(url, {
      headers: { Accept: "application/json" },
      cache: "no-store",
      signal: AbortSignal.timeout(PROBE_TIMEOUT_MS),
    });
  } catch {
    throw new JellyfinError("Could not reach the Jellyfin server (timeout or network error).", 504);
  }
  if (res.status === 401 || res.status === 403) {
    throw new JellyfinError("The Jellyfin server rejected the API key.", 401);
  }
  if (!res.ok) {
    throw new JellyfinError(`The Jellyfin server answered HTTP ${res.status}.`, 502);
  }
  try {
    return (await res.json()) as T;
  } catch {
    throw new JellyfinError("The Jellyfin server returned an unexpected response.", 502);
  }
}

interface SystemInfoResponse {
  ServerName?: string;
  Version?: string;
  Id?: string;
}

export interface JellyfinProbe {
  connected: boolean;
  serverName?: string;
  version?: string;
  error?: string;
}

/** Cheap reachability + key check. */
export async function probeJellyfin(config: JellyfinConfig): Promise<JellyfinProbe> {
  try {
    const info = await jellyfinJson<SystemInfoResponse>(config, { path: "/System/Info" });
    return {
      connected: true,
      serverName: info.ServerName || "Jellyfin",
      version: info.Version,
    };
  } catch (err) {
    const message =
      err instanceof JellyfinError ? err.message : "The Jellyfin server could not be reached.";
    return { connected: false, error: message };
  }
}

/* ------------------------------------------------------------- episode index */

export interface JellyfinEpisodeItem {
  itemId: string;
  seriesName: string;
  season: number;
  episode: number;
  name: string;
}

interface ItemsResponse {
  Items?: Array<{
    Id?: string;
    Name?: string;
    SeriesName?: string;
    ParentIndexNumber?: number;
    IndexNumber?: number;
  }>;
  TotalRecordCount?: number;
}

interface IndexCacheEntry {
  key: string;
  ts: number;
  items: JellyfinEpisodeItem[];
  total: number;
}

let indexCache: IndexCacheEntry = { key: "", ts: 0, items: [], total: 0 };
let indexInflight: { key: string; promise: Promise<{ items: JellyfinEpisodeItem[]; total: number }> } | null =
  null;

function configKey(config: JellyfinConfig): string {
  return `${config.baseUrl}|${config.apiKey}`;
}

export function invalidateJellyfinIndex(): void {
  indexCache.key = "";
  indexCache.ts = 0;
}

/**
 * Mirrors the Jellyfin episode index in memory (5 min TTL + request
 * deduplication). Items missing season/episode numbers are skipped.
 */
export async function fetchEpisodeIndex(
  config: JellyfinConfig,
  force = false,
): Promise<{ items: JellyfinEpisodeItem[]; total: number }> {
  const key = configKey(config);
  if (
    !force &&
    indexCache.key === key &&
    Date.now() - indexCache.ts < INDEX_TTL_MS
  ) {
    return { items: indexCache.items, total: indexCache.total };
  }
  if (indexInflight && indexInflight.key === key) {
    return indexInflight.promise;
  }

  const load = (async () => {
    const data = await jellyfinJson<ItemsResponse>(config, {
      path: "/Items",
      params: { Recursive: "true", IncludeItemTypes: "Episode" },
    });
    const items: JellyfinEpisodeItem[] = (data.Items ?? [])
      .filter(
        (it) =>
          typeof it.Id === "string" &&
          typeof it.SeriesName === "string" &&
          typeof it.ParentIndexNumber === "number" &&
          typeof it.IndexNumber === "number",
      )
      .map((it) => ({
        itemId: it.Id as string,
        seriesName: it.SeriesName as string,
        season: it.ParentIndexNumber as number,
        episode: it.IndexNumber as number,
        name: typeof it.Name === "string" ? it.Name : "Untitled",
      }));
    items.sort(
      (a, b) =>
        a.seriesName.localeCompare(b.seriesName) || a.season - b.season || a.episode - b.episode,
    );
    indexCache.key = key;
    indexCache.ts = Date.now();
    indexCache.items = items;
    indexCache.total = data.TotalRecordCount ?? items.length;
    return { items, total: indexCache.total };
  })();

  indexInflight = { key, promise: load };
  try {
    return await load;
  } finally {
    if (indexInflight?.promise === load) indexInflight = null;
  }
}

/* ------------------------------------------------------------------ matching */

/**
 * Normalizes a series title for comparison: casefolded, diacritics stripped,
 * "&" → "and", leading "the" dropped, non-alphanumerics collapsed.
 */
export function normalizeTitle(title: string): string {
  const folded = title
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
  return folded.replace(/^the\s+/, "").trim();
}

/**
 * Matches a TVMaze show (name + season + episode number) to a Jellyfin
 * episode item. Exact S/E match on the normalized series title.
 */
export function matchEpisodeInIndex(
  items: JellyfinEpisodeItem[],
  showTitle: string,
  season: number,
  episode: number,
): JellyfinEpisodeItem | null {
  const target = normalizeTitle(showTitle);
  if (!target) return null;
  for (const item of items) {
    if (
      item.season === season &&
      item.episode === episode &&
      normalizeTitle(item.seriesName) === target
    ) {
      return item;
    }
  }
  return null;
}

/* ------------------------------------------------------------------ stream URL */

const LOOPBACK_HOSTS = new Set(["localhost", "127.0.0.1", "0.0.0.0", "[::1]", "::1"]);

function isLoopbackHost(hostname: string): boolean {
  const host = hostname.toLowerCase();
  return LOOPBACK_HOSTS.has(host) || host.endsWith(".localhost");
}

/**
 * Builds the direct stream URL (static remux — no server transcode):
 *   {base}/Videos/{itemId}/stream?static=true&api_key=…
 *
 * Loopback sources are rewritten to the preview-gateway form
 *   /Videos/{itemId}/stream?static=true&api_key=…&XTransformPort={port}
 * so the <video> element stays same-origin through the gateway instead of
 * hitting a cross-origin http://localhost URL the browser can't reach.
 */
export function buildStreamUrl(config: JellyfinConfig, itemId: string): string {
  const encodedKey = encodeURIComponent(config.apiKey);
  let u: URL;
  try {
    u = new URL(config.baseUrl);
  } catch {
    return "";
  }
  const safeId = encodeURIComponent(itemId);
  const base = config.baseUrl;
  if (isLoopbackHost(u.hostname)) {
    return `/Videos/${safeId}/stream?static=true&api_key=${encodedKey}&XTransformPort=${u.port}`;
  }
  return `${base}/Videos/${safeId}/stream?static=true&api_key=${encodedKey}`;
}

/* ------------------------------------------------------------------ status DTO */

export interface JellyfinStatus {
  configured: boolean;
  source?: JellyfinConfigSource;
  baseUrl?: string;
  keyHint?: string;
  savedAt?: string | null;
  connected?: boolean;
  serverName?: string;
  version?: string;
  episodeCount?: number;
  error?: string;
}

/**
 * Full status snapshot for the settings UI: config resolution + live probe +
 * cached index count. Never throws — failures become `connected: false`.
 */
export async function describeJellyfin(): Promise<JellyfinStatus> {
  const config = await getJellyfinConfig();
  if (!config) return { configured: false };
  const probe = await probeJellyfin(config);
  const status: JellyfinStatus = {
    configured: true,
    source: config.source,
    baseUrl: safeBaseUrl(config.baseUrl),
    keyHint: maskKey(config.apiKey),
    savedAt: config.savedAt ? config.savedAt.toISOString() : null,
    connected: probe.connected,
    serverName: probe.serverName,
    version: probe.version,
    error: probe.error,
  };
  if (probe.connected) {
    try {
      const { items, total } = await fetchEpisodeIndex(config);
      status.episodeCount = items.length || total;
    } catch {
      // Probe passed but the index fetch failed — leave the count off.
    }
  }
  return status;
}

/* ------------------------------------------------------------------ persistence */

export interface SaveJellyfinResult {
  ok: boolean;
  status: JellyfinStatus;
  /** Set when the probe failed — the config is NOT saved in that case. */
  error?: string;
}

/**
 * Validates, live-tests, and persists the connection. A config is only ever
 * saved when the Jellyfin server confirms the API key — no typo'd servers.
 */
export async function saveJellyfinConfig(
  rawBaseUrl: string,
  rawApiKey: string,
): Promise<SaveJellyfinResult> {
  const urlError = validateBaseUrl(rawBaseUrl);
  if (urlError) {
    return { ok: false, status: await describeJellyfin(), error: urlError };
  }
  const keyError = validateApiKey(rawApiKey);
  if (keyError) {
    return { ok: false, status: await describeJellyfin(), error: keyError };
  }

  const candidate: JellyfinConfig = {
    baseUrl: stripTrailingSlashes(rawBaseUrl.trim()),
    apiKey: rawApiKey.trim(),
    source: "database",
    savedAt: new Date(),
  };

  const probe = await probeJellyfin(candidate);
  if (!probe.connected) {
    return { ok: false, status: await describeJellyfin(), error: probe.error };
  }

  await db.appSetting.upsert({
    where: { key: SETTING_BASE_URL },
    update: { value: candidate.baseUrl },
    create: { key: SETTING_BASE_URL, value: candidate.baseUrl },
  });
  await db.appSetting.upsert({
    where: { key: SETTING_API_KEY },
    update: { value: candidate.apiKey },
    create: { key: SETTING_API_KEY, value: candidate.apiKey },
  });
  invalidateJellyfinIndex();

  return { ok: true, status: await describeJellyfin() };
}

/** Removes the database-stored config (env-based config survives). */
export async function clearJellyfinConfig(): Promise<JellyfinStatus> {
  await db.appSetting.deleteMany({ where: { key: { in: [SETTING_BASE_URL, SETTING_API_KEY] } } });
  invalidateJellyfinIndex();
  return describeJellyfin();
}
