import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getSessionUser } from "@/lib/auth-server";
import { clientKey, rateLimit } from "@/lib/rate-limit";
import { toProgressDto } from "@/lib/playback-auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * Per-user playback progress (resume positions).
 *
 *   GET   /api/playback/progress?mediaId=…  → { progress: PlaybackProgressDto | null }
 *   PATCH /api/playback/progress            → save position (upsert, one row
 *                                              per user + media item)
 *
 * Strictly authenticated and strictly per-user: nobody can read or write
 * another account's progress. Responses are no-store (personalized data must
 * never be cached, including by the PWA service worker).
 */

const MEDIA_ID_MAX = 64;
const MAX_SECONDS = 24 * 60 * 60; // sanity cap for position/duration
/** Completion threshold: >= 95% watched counts as finished. */
const COMPLETION_THRESHOLD = 0.95;

interface ProgressBody {
  mediaId?: unknown;
  positionSeconds?: unknown;
  durationSeconds?: unknown;
  completed?: unknown;
}

function intField(v: unknown): number | null {
  if (typeof v !== "number" || !Number.isFinite(v)) return null;
  return Math.max(0, Math.min(MAX_SECONDS, Math.round(v)));
}

export async function GET(req: NextRequest) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json(
      { error: "Sign in first." },
      { status: 401, headers: { "Cache-Control": "no-store" } },
    );
  }

  const mediaId = req.nextUrl.searchParams.get("mediaId")?.trim() ?? "";
  if (!mediaId || mediaId.length > MEDIA_ID_MAX) {
    return NextResponse.json(
      { error: "A valid mediaId is required." },
      { status: 400, headers: { "Cache-Control": "no-store" } },
    );
  }

  const row = await db.playbackProgress.findUnique({
    where: { userId_mediaItemId: { userId: user.id, mediaItemId: mediaId } },
  });
  return NextResponse.json(
    { progress: row ? toProgressDto(row) : null },
    { headers: { "Cache-Control": "no-store" } },
  );
}

export async function PATCH(req: NextRequest) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json(
      { error: "Sign in first." },
      { status: 401, headers: { "Cache-Control": "no-store" } },
    );
  }
  if (!rateLimit(clientKey(req, "progress"), 240)) {
    return NextResponse.json(
      { error: "Too many progress updates." },
      { status: 429, headers: { "Cache-Control": "no-store" } },
    );
  }

  let body: ProgressBody;
  try {
    body = (await req.json()) as ProgressBody;
  } catch {
    return NextResponse.json(
      { error: "Invalid request body." },
      { status: 400, headers: { "Cache-Control": "no-store" } },
    );
  }

  const mediaId = typeof body.mediaId === "string" ? body.mediaId.trim() : "";
  const positionSeconds = intField(body.positionSeconds);
  if (!mediaId || mediaId.length > MEDIA_ID_MAX || positionSeconds === null) {
    return NextResponse.json(
      { error: "mediaId and a numeric positionSeconds are required." },
      { status: 400, headers: { "Cache-Control": "no-store" } },
    );
  }
  const durationSeconds = intField(body.durationSeconds) ?? 0;
  // Explicit `completed: false` lets a viewer "start over"; otherwise the
  // 95% threshold marks finished playback automatically.
  const completed =
    typeof body.completed === "boolean"
      ? body.completed
      : durationSeconds > 0 && positionSeconds >= durationSeconds * COMPLETION_THRESHOLD;

  const media = await db.mediaItem.findUnique({ where: { id: mediaId }, select: { id: true } });
  if (!media) {
    return NextResponse.json(
      { error: "Media not found." },
      { status: 404, headers: { "Cache-Control": "no-store" } },
    );
  }

  const row = await db.playbackProgress.upsert({
    where: { userId_mediaItemId: { userId: user.id, mediaItemId: mediaId } },
    create: { userId: user.id, mediaItemId: mediaId, positionSeconds, durationSeconds, completed },
    update: { positionSeconds, durationSeconds, completed },
  });

  return NextResponse.json(
    { ok: true, progress: toProgressDto(row) },
    { headers: { "Cache-Control": "no-store" } },
  );
}
