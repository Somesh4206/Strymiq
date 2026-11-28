"use client";

/**
 * Browser-side HTTP client with:
 *  - TTL memory cache (per tab) to avoid repeat calls while navigating
 *  - In-flight request deduplication
 *  - AbortController support so stale requests can be cancelled
 *  - Normalized ApiError for clean UI error states
 */

export class ApiError extends Error {
  status: number;
  offline: boolean;

  constructor(message: string, status: number, offline = false) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.offline = offline;
  }
}

interface CacheEntry {
  ts: number;
  data: unknown;
}

const cache = new Map<string, CacheEntry>();
const inflight = new Map<string, Promise<unknown>>();

export interface ApiGetOptions {
  signal?: AbortSignal;
  /** Cache TTL in ms (0 = no cache). */
  ttlMs?: number;
}

export function clearApiCache(prefix?: string): void {
  if (!prefix) {
    cache.clear();
    return;
  }
  for (const key of cache.keys()) {
    if (key.startsWith(prefix)) cache.delete(key);
  }
}

export function cacheSize(): number {
  return cache.size;
}

async function request<T>(
  method: "GET" | "POST" | "PUT" | "PATCH" | "DELETE",
  url: string,
  body?: unknown,
  options: ApiGetOptions = {},
): Promise<T> {
  let res: Response;
  try {
    res = await fetch(url, {
      method,
      headers: body !== undefined ? { "Content-Type": "application/json" } : undefined,
      body: body !== undefined ? JSON.stringify(body) : undefined,
      signal: options.signal,
      credentials: "same-origin",
    });
  } catch (err) {
    if ((err as Error).name === "AbortError") throw err;
    throw new ApiError(
      "You appear to be offline. Reconnect and try again.",
      0,
      true,
    );
  }

  if (res.status === 204) return undefined as T;

  let payload: unknown = null;
  try {
    payload = await res.json();
  } catch {
    /* non-JSON body */
  }

  if (!res.ok) {
    const message =
      payload && typeof payload === "object" && "error" in payload
        ? String((payload as { error: unknown }).error)
        : `Request failed (${res.status})`;
    const offline = Boolean(
      payload && typeof payload === "object" && "offline" in payload && (payload as { offline: unknown }).offline,
    );
    throw new ApiError(message, res.status, offline);
  }

  return payload as T;
}

export async function apiGet<T>(url: string, options: ApiGetOptions = {}): Promise<T> {
  const ttlMs = options.ttlMs ?? 0;
  const cached = ttlMs > 0 ? cache.get(url) : null;
  if (cached && Date.now() - cached.ts < ttlMs) return cached.data as T;

  const existing = inflight.get(url);
  if (existing) return (await existing) as T;

  const promise = request<T>("GET", url, undefined, options)
    .then((data) => {
      if (ttlMs > 0) cache.set(url, { ts: Date.now(), data });
      return data;
    })
    .finally(() => {
      inflight.delete(url);
    });

  inflight.set(url, promise);
  return promise;
}

/**
 * apiGet wrapped in the { data, offline } shape consumed by useFetch —
 * use this inside useFetch fetchers that hit Strymiq's own API.
 */
export async function apiGetResult<T>(
  url: string,
  options: ApiGetOptions = {},
): Promise<{ data: T; offline: boolean }> {
  return { data: await apiGet<T>(url, options), offline: false };
}

export function apiPost<T>(url: string, body?: unknown): Promise<T> {
  return request<T>("POST", url, body);
}

export function apiPut<T>(url: string, body?: unknown): Promise<T> {
  return request<T>("PUT", url, body);
}

export function apiPatch<T>(url: string, body?: unknown): Promise<T> {
  return request<T>("PATCH", url, body);
}

export function apiDelete<T>(url: string): Promise<T> {
  return request<T>("DELETE", url);
}
