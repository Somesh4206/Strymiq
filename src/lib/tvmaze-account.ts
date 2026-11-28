/**
 * TVMaze Premium user-account client + watchlist sync engine.
 *
 * Authentication (per the official user-API spec at
 * https://static.tvmaze.com/apidoc/v1.yaml): HTTP Basic where the username is
 * the TVmaze username and the password is the API key.
 *
 * Endpoints used:
 *   GET    /v1/user/follows/shows?embed=show   → followed shows (+ snapshots)
 *   PUT    /v1/user/follows/shows/:id          → follow a show
 *   GET    /v1/user/episodes                   → all marked (watched) episodes
 *   GET    /v1/user/votes/shows                → show votes (1-10)
 *   GET    /v1/scrobble/shows/:id?embed=episode → marks for one show
 *   POST   /v1/scrobble/shows?tvmaze_id=:id    → bulk-mark episodes as watched
 *
 * Only ever invoked from Next.js route handlers. Credentials are stored
 * server-side (TvmazeLink table) and never sent to the browser.
 */

import { request as httpsRequest } from "node:https";
import { request as httpRequest } from "node:http";
import type { IncomingHttpHeaders } from "node:http";
import { db } from "@/lib/db";
import { tvmazeFetch } from "@/lib/tvmaze-server";

// TVMAZE_V1_BASE exists for offline engine tests only; production always
// uses the real endpoint.
const TVMAZE_V1_BASE = process.env.TVMAZE_V1_BASE ?? "https://api.tvmaze.com/v1";

/* ------------------------- errors & pacing ------------------------- */

export class TvmazeAccountError extends Error {
  status: number;

  constructor(message: string, status = 502) {
    super(message);
    this.name = "TvmazeAccountError";
    this.status = status;
  }
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/** TVMaze asks for ≤20 calls / 10s — writes are paced well under that. */
const WRITE_PACE_MS = 550;
const READ_PACE_MS = 350;

/* ------------------------- raw API shapes ------------------------- */

export interface TvmazeCreds {
  username: string;
  apiKey: string;
}

interface RawEpisode {
  id?: number;
  season?: number | null;
  number?: number | null;
  name?: string | null;
  airdate?: string | null;
  _links?: { show?: { href?: string } };
}

interface RawShow {
  id?: number;
  name?: string;
  image?: { medium?: string | null; original?: string | null } | null;
  rating?: { average?: number | null } | null;
  genres?: string[];
  status?: string;
  premiered?: string | null;
  language?: string | null;
  network?: { name?: string } | null;
  webChannel?: { name?: string } | null;
  runtime?: number | null;
  averageRuntime?: number | null;
}

interface ShowFollow {
  show_id?: number;
  _embedded?: { show?: RawShow };
}

interface MarkedEpisode {
  episode_id?: number;
  marked_at?: number;
  type?: number;
  _embedded?: { episode?: RawEpisode };
}

interface ShowVote {
  show_id?: number;
  vote?: number;
}

interface BulkItem {
  code?: number;
  message?: string;
}

/* ------------------------- low-level client ------------------------- */

interface UpstreamResponse {
  status: number;
  headers: IncomingHttpHeaders;
  body: string;
}

function requestV1(
  creds: TvmazeCreds,
  method: "GET" | "PUT" | "POST" | "DELETE",
  path: string,
  body?: unknown,
  timeoutMs = 15_000,
): Promise<UpstreamResponse> {
  const auth = Buffer.from(`${creds.username}:${creds.apiKey}`).toString("base64");
  const payload = body === undefined ? null : Buffer.from(JSON.stringify(body), "utf-8");
  const headers: Record<string, string> = {
    Accept: "application/json",
    Authorization: `Basic ${auth}`,
    "User-Agent": "Strymiq/1.0 (legal TV discovery; https://www.tvmaze.com/api)",
  };
  if (payload) {
    headers["Content-Type"] = "application/json";
    headers["Content-Length"] = String(payload.length);
  }

  return new Promise((resolve, reject) => {
    const url = `${TVMAZE_V1_BASE}/${path}`;
    const doRequest = url.startsWith("https:") ? httpsRequest : httpRequest;
    const req = doRequest(
      url,
      { method, headers, timeout: timeoutMs },
      (res) => {
        const chunks: Buffer[] = [];
        res.on("data", (chunk: Buffer) => chunks.push(chunk));
        res.on("end", () =>
          resolve({
            status: res.statusCode ?? 0,
            headers: res.headers,
            body: Buffer.concat(chunks).toString("utf-8"),
          }),
        );
        res.on("error", (err) => reject(err));
      },
    );
    req.on("timeout", () => req.destroy(new Error("upstream timeout")));
    req.on("error", (err) => reject(err));
    if (payload) req.write(payload);
    req.end();
  });
}

/** One retry on 429/5xx with backoff (honoring Retry-After). */
async function v1Call<T>(
  creds: TvmazeCreds,
  method: "GET" | "PUT" | "POST" | "DELETE",
  path: string,
  body?: unknown,
): Promise<T> {
  let res: UpstreamResponse | null = null;
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      res = await requestV1(creds, method, path, body);
    } catch {
      if (attempt === 1) {
        throw new TvmazeAccountError("TVMaze is unreachable right now. Try again shortly.", 503);
      }
      await sleep(800);
      continue;
    }

    if ((res.status === 429 || res.status >= 500) && attempt === 0) {
      const retryAfter = Number(res.headers["retry-after"]);
      const wait = Number.isFinite(retryAfter) && retryAfter > 0 ? retryAfter * 1000 : 1200;
      await sleep(Math.min(wait, 5000));
      continue;
    }
    break;
  }

  const status = res?.status ?? 0;
  const text = res?.body ?? "";

  let json: unknown = null;
  try {
    json = text ? JSON.parse(text) : null;
  } catch {
    json = null;
  }

  if (status === 401) {
    throw new TvmazeAccountError("TVMaze rejected these credentials (invalid username or API key).", 401);
  }
  if (status === 404) {
    throw new TvmazeAccountError("TVMaze has no record for this request.", 404);
  }
  if (status === 422) {
    const message =
      json && typeof json === "object" && "message" in json
        ? String((json as { message: unknown }).message)
        : "TVMaze could not apply that change.";
    throw new TvmazeAccountError(`TVMaze rejected the input: ${message}`, 422);
  }
  if (status < 200 || status >= 300) {
    throw new TvmazeAccountError(`TVMaze responded ${status}.`, 502);
  }

  return json as T;
}

/* ------------------------- helpers ------------------------- */

/** "HQ6sVi6SO8…Xnn" — safe to show in the browser. */
export function maskKey(key: string): string {
  const clean = key.trim();
  if (clean.length <= 8) return "•".repeat(Math.max(4, clean.length));
  return `${clean.slice(0, 4)}…${clean.slice(-3)}`;
}

/** The normalized show snapshot shape the watchlist UI expects. */
function buildSnapshot(show: RawShow): Record<string, unknown> {
  return {
    id: typeof show.id === "number" ? show.id : 0,
    name: typeof show.name === "string" ? show.name.slice(0, 200) : "",
    image:
      show.image && typeof show.image === "object"
        ? {
            medium: typeof show.image.medium === "string" ? show.image.medium : null,
            original: typeof show.image.original === "string" ? show.image.original : null,
          }
        : null,
    rating: typeof show.rating?.average === "number" ? show.rating.average : null,
    genres: Array.isArray(show.genres) ? show.genres.filter((g) => typeof g === "string").slice(0, 20) : [],
    status: typeof show.status === "string" ? show.status.slice(0, 40) : "",
    premiered: typeof show.premiered === "string" ? show.premiered.slice(0, 10) : null,
    language: typeof show.language === "string" ? show.language.slice(0, 40) : null,
    network:
      typeof show.network?.name === "string"
        ? show.network.name.slice(0, 80)
        : typeof show.webChannel?.name === "string"
          ? show.webChannel.name.slice(0, 80)
          : null,
    runtime: typeof show.averageRuntime === "number" ? show.averageRuntime : (show.runtime ?? null),
  };
}

/** TVMaze 1-10 vote → Strymiq 1-5 stars. */
function voteToStars(vote: number): number {
  return Math.max(1, Math.min(5, Math.round(vote / 2)));
}

/** Is the pointer (season, episode) behind this episode? */
function behind(cs: number, ce: number, season: number, episode: number): boolean {
  return season > cs || (season === cs && episode > ce);
}

function showIdFromEpisode(ep: RawEpisode): number | null {
  const href = ep._links?.show?.href ?? "";
  const m = /\/shows\/(\d+)\/?$/.exec(href);
  return m ? Number(m[1]) : null;
}

/* ------------------------- import (pull) ------------------------- */

export interface ImportSummary {
  direction: "import";
  at: string;
  followsTotal: number;
  showsImported: number;
  showsExisting: number;
  progressAdvanced: number;
  ratingsImported: number;
  episodesSeen: number;
  orphanShowsSkipped: number;
  warnings: string[];
}

const MAX_IMPORT_FOLLOWS = 400;
const MAX_ORPHAN_FETCHES = 40;

export async function importFromTvmaze(userId: string, creds: TvmazeCreds): Promise<ImportSummary> {
  const warnings: string[] = [];

  // 1. Followed shows (with full show snapshots).
  const follows = (await v1Call<ShowFollow[]>(creds, "GET", "user/follows/shows?embed=show")) ?? [];
  const followsSliced = follows.slice(0, MAX_IMPORT_FOLLOWS);
  if (follows.length > MAX_IMPORT_FOLLOWS) {
    warnings.push(`Only the first ${MAX_IMPORT_FOLLOWS} followed shows were imported.`);
  }

  // 2. All marked (watched) episodes.
  const marks = (await v1Call<MarkedEpisode[]>(creds, "GET", "user/episodes")) ?? [];
  const episodesSeen = marks.length;

  // Build showId → furthest watched (season, number) map.
  const furthest = new Map<number, { season: number; episode: number }>();
  const feedMarks = (showId: number, season: number, episode: number) => {
    const current = furthest.get(showId);
    if (!current || behind(current.season, current.episode, season, episode)) {
      furthest.set(showId, { season, episode });
    }
  };

  const followsById = new Map<number, ShowFollow>();
  for (const f of followsSliced) {
    if (typeof f.show_id === "number") followsById.set(f.show_id, f);
  }

  let usedFallback = false;
  for (const mark of marks) {
    const ep = mark._embedded?.episode;
    const showId = ep ? showIdFromEpisode(ep) : null;
    if (typeof ep?.season === "number" && typeof ep.number === "number" && showId) {
      feedMarks(showId, ep.season, ep.number);
    }
  }

  // Fallback: the flat /user/episodes list may omit embedded episode data.
  // Per-show scrobble reads give us season/number for each followed show.
  if (furthest.size === 0 && followsSliced.length > 0) {
    usedFallback = true;
    for (const f of followsSliced.slice(0, 80)) {
      if (typeof f.show_id !== "number") continue;
      try {
        const perShow = await v1Call<MarkedEpisode[]>(
          creds,
          "GET",
          `scrobble/shows/${f.show_id}?embed=episode`,
        );
        for (const mark of perShow ?? []) {
          const ep = mark._embedded?.episode;
          if (typeof ep?.season === "number" && typeof ep.number === "number" && typeof f.show_id === "number") {
            feedMarks(f.show_id, ep.season, ep.number);
          }
        }
        await sleep(READ_PACE_MS);
      } catch {
        warnings.push(`Could not read watched episodes for one show (id ${f.show_id}).`);
      }
    }
  }
  if (usedFallback && furthest.size === 0 && episodesSeen > 0) {
    warnings.push("Watched episodes exist but their details could not be resolved this time.");
  }

  // 3. Show votes (1-10) → star ratings for entries without one.
  const votes = (await v1Call<ShowVote[]>(creds, "GET", "user/votes/shows")) ?? [];
  const voteByShow = new Map<number, number>();
  for (const v of votes) {
    if (typeof v.show_id === "number" && typeof v.vote === "number" && v.vote >= 1 && v.vote <= 10) {
      voteByShow.set(v.show_id, v.vote);
    }
  }

  // 4. Upsert local watchlist rows.
  const existing = await db.watchlistItem.findMany({ where: { userId } });
  const existingByShow = new Map(existing.map((i) => [i.showId, i]));

  let showsImported = 0;
  let showsExisting = 0;
  let progressAdvanced = 0;
  let ratingsImported = 0;
  let orphanShowsSkipped = 0;

  const snapshotByShow = new Map<number, RawShow>();
  for (const f of followsSliced) {
    if (typeof f.show_id === "number" && f._embedded?.show) {
      snapshotByShow.set(f.show_id, f._embedded.show);
    }
  }

  for (const showId of followsById.keys()) {
    const entry = existingByShow.get(showId);
    const remote = furthest.get(showId);
    const vote = voteByShow.get(showId);
    const snapshot = snapshotByShow.get(showId);

    if (!entry) {
      await db.watchlistItem.create({
        data: {
          userId,
          showId,
          status: remote ? "watching" : "want",
          rating: vote !== undefined ? voteToStars(vote) : null,
          currentSeason: remote ? remote.season : 1,
          currentEpisode: remote ? remote.episode : 0,
          totalEpisodes: 0,
          note: "",
          showJson: snapshot ? JSON.stringify(buildSnapshot(snapshot)) : "{}",
        },
      });
      showsImported++;
      continue;
    }

    showsExisting++;
    const patch: {
      currentSeason?: number;
      currentEpisode?: number;
      status?: string;
      rating?: number | null;
    } = {};

    if (remote && behind(entry.currentSeason, entry.currentEpisode, remote.season, remote.episode)) {
      patch.currentSeason = remote.season;
      patch.currentEpisode = remote.episode;
      if (entry.status === "want") patch.status = "watching";
    }
    if (entry.rating === null && vote !== undefined) {
      patch.rating = voteToStars(vote);
    }
    if (Object.keys(patch).length) {
      if (patch.currentSeason !== undefined) progressAdvanced++;
      if (patch.rating !== undefined && patch.rating !== null) ratingsImported++;
      await db.watchlistItem.update({ where: { id: entry.id }, data: patch });
    }
  }

  // Watched-but-unfollowed shows ("orphans"): count only, unless we already
  // know them — creating entries for them would need extra lookups.
  const knownIds = new Set([...followsById.keys(), ...existingByShow.keys()]);
  for (const showId of furthest.keys()) {
    if (!knownIds.has(showId)) orphanShowsSkipped++;
  }

  return {
    direction: "import",
    at: new Date().toISOString(),
    followsTotal: follows.length,
    showsImported,
    showsExisting,
    progressAdvanced,
    ratingsImported,
    episodesSeen,
    orphanShowsSkipped,
    warnings,
  };
}

/* ------------------------- push (write to TVMaze) ------------------------- */

export interface PushSummary {
  direction: "push";
  at: string;
  localShows: number;
  followsPushed: number;
  showsExamined: number;
  showsMarked: number;
  episodesMarked: number;
  partial: boolean;
  warnings: string[];
}

const MAX_PUSH_FOLLOWS = 60;
const MAX_PUSH_SHOWS = 40;
const MAX_PUSH_EPISODES = 600;

interface PublicEpisode {
  id?: number;
  season?: number | null;
  number?: number | null;
}

export async function pushToTvmaze(userId: string, creds: TvmazeCreds): Promise<PushSummary> {
  const warnings: string[] = [];
  const local = await db.watchlistItem.findMany({ where: { userId } });
  if (!local.length) {
    return {
      direction: "push",
      at: new Date().toISOString(),
      localShows: 0,
      followsPushed: 0,
      showsExamined: 0,
      showsMarked: 0,
      episodesMarked: 0,
      partial: false,
      warnings: ["Your Strymiq watchlist is empty — nothing to push."],
    };
  }

  // 1. Follow shows locally tracked that TVMaze doesn't know about yet.
  const remoteFollows = (await v1Call<ShowFollow[]>(creds, "GET", "user/follows/shows")) ?? [];
  const remoteIds = new Set(
    remoteFollows.map((f) => f.show_id).filter((id): id is number => typeof id === "number"),
  );

  let followsPushed = 0;
  let partial = false;
  const toFollow = local.filter((i) => !remoteIds.has(i.showId)).slice(0, MAX_PUSH_FOLLOWS);
  if (local.filter((i) => !remoteIds.has(i.showId)).length > MAX_PUSH_FOLLOWS) partial = true;

  for (const item of toFollow) {
    try {
      await v1Call(creds, "PUT", `user/follows/shows/${item.showId}`);
      followsPushed++;
      await sleep(WRITE_PACE_MS);
    } catch (err) {
      warnings.push(`Could not follow “${item.showId}” on TVMaze (${(err as Error).message}).`);
    }
  }

  // 2. Push watched progress for shows with a pointer beyond episode 0.
  let showsExamined = 0;
  let showsMarked = 0;
  let episodesMarked = 0;

  const withProgress = local
    .filter((i) => i.currentEpisode > 0 || i.currentSeason > 1)
    .sort((a, b) => b.updatedAt.getTime() - a.updatedAt.getTime())
    .slice(0, MAX_PUSH_SHOWS);
  if (local.filter((i) => i.currentEpisode > 0 || i.currentSeason > 1).length > MAX_PUSH_SHOWS) {
    partial = true;
  }

  for (const item of withProgress) {
    if (episodesMarked >= MAX_PUSH_EPISODES) {
      partial = true;
      warnings.push("Episode-mark cap reached for this run — sync again to continue.");
      break;
    }
    showsExamined++;

    try {
      // What does TVMaze already have marked for this show?
      const remoteMarks = (await v1Call<MarkedEpisode[]>(
        creds,
        "GET",
        `scrobble/shows/${item.showId}?embed=episode`,
      )) ?? [];
      const markedIds = new Set(
        remoteMarks.map((m) => m.episode_id).filter((id): id is number => typeof id === "number"),
      );
      await sleep(READ_PACE_MS);

      // Public episode list for this show (cached 55 min upstream).
      const { body } = await tvmazeFetch({
        path: `shows/${item.showId}/episodes`,
        params: new URLSearchParams(),
      });
      let episodes: PublicEpisode[] = [];
      try {
        episodes = JSON.parse(body) as PublicEpisode[];
      } catch {
        warnings.push(`Could not read the episode list for show id ${item.showId}.`);
        continue;
      }

      // Everything up to the local pointer that TVMaze doesn't have yet.
      const toMark = episodes.filter(
        (ep) =>
          typeof ep.season === "number" &&
          ep.season >= 1 &&
          typeof ep.number === "number" &&
          (ep.season < item.currentSeason ||
            (ep.season === item.currentSeason && ep.number <= item.currentEpisode)) &&
          !markedIds.has(ep.id ?? -1),
      );
      if (!toMark.length) continue;

      const capped = toMark.slice(0, MAX_PUSH_EPISODES - episodesMarked);
      if (capped.length < toMark.length) partial = true;

      const bulk = (await v1Call<BulkItem[]>(
        creds,
        "POST",
        `scrobble/shows?tvmaze_id=${item.showId}`,
        capped.map((ep) => ({ season: ep.season, episode: ep.number })),
      )) ?? [];

      const ok = bulk.filter((b) => b.code === undefined || (typeof b.code === "number" && b.code < 300)).length;
      if (ok > 0) {
        showsMarked++;
        episodesMarked += Math.min(ok, capped.length);
      } else if (Array.isArray(bulk) && bulk.length === 0) {
        // Some responses return an empty array for an all-ok batch.
        showsMarked++;
        episodesMarked += capped.length;
      } else if (bulk.length) {
        const reason = bulk.find((b) => b.message)?.message ?? "unknown error";
        warnings.push(`TVMaze could not mark episodes for show id ${item.showId}: ${reason}.`);
      }
      await sleep(WRITE_PACE_MS);
    } catch (err) {
      if (err instanceof TvmazeAccountError && err.status === 401) throw err;
      warnings.push(`Skipped show id ${item.showId}: ${(err as Error).message}`);
    }
  }

  return {
    direction: "push",
    at: new Date().toISOString(),
    localShows: local.length,
    followsPushed,
    showsExamined,
    showsMarked,
    episodesMarked,
    partial,
    warnings,
  };
}

/* ------------------------- connection helpers ------------------------- */

/** Verifies credentials by asking TVMaze for the followed-shows list. */
export async function validateTvmazeCredentials(
  creds: TvmazeCreds,
): Promise<{ ok: true; followsCount: number }> {
  const follows = await v1Call<ShowFollow[]>(creds, "GET", "user/follows/shows");
  return { ok: true, followsCount: Array.isArray(follows) ? follows.length : 0 };
}

export function summaryFromJson(raw: string): Record<string, unknown> | null {
  try {
    const parsed = JSON.parse(raw || "{}") as unknown;
    return parsed && typeof parsed === "object" ? (parsed as Record<string, unknown>) : null;
  } catch {
    return null;
  }
}
