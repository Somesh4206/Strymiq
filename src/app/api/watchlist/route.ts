import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getSessionUser } from "@/lib/auth-server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * Cloud watchlist sync.
 *  GET    /api/watchlist                  → all entries for the signed-in user
 *  PUT    /api/watchlist {entries:[…]}    → conflict-safe upsert (newer updatedAt wins)
 *  DELETE /api/watchlist?showId=123       → remove one entry
 */

interface EntryInput {
  showId?: number;
  status?: string;
  rating?: number | null;
  currentSeason?: number;
  currentEpisode?: number;
  totalEpisodes?: number;
  note?: string;
  updatedAt?: string;
  show?: Record<string, unknown>;
}

const VALID_STATUSES = new Set(["want", "watching", "completed", "paused", "dropped"]);

/** Accepts only safe primitive values from the show snapshot. */
function sanitizeSnapshot(show: Record<string, unknown> | undefined): string {
  if (!show || typeof show !== "object") return "{}";
  const s = show;
  const safe = {
    id: typeof s.id === "number" ? s.id : 0,
    name: typeof s.name === "string" ? s.name.slice(0, 200) : "",
    image:
      s.image && typeof s.image === "object"
        ? {
            medium: typeof (s.image as Record<string, unknown>).medium === "string" ? (s.image as Record<string, unknown>).medium : null,
            original: typeof (s.image as Record<string, unknown>).original === "string" ? (s.image as Record<string, unknown>).original : null,
          }
        : null,
    rating: typeof s.rating === "number" ? s.rating : null,
    genres: Array.isArray(s.genres) ? s.genres.filter((g) => typeof g === "string").slice(0, 20) : [],
    status: typeof s.status === "string" ? s.status.slice(0, 40) : "",
    premiered: typeof s.premiered === "string" ? s.premiered.slice(0, 10) : null,
    language: typeof s.language === "string" ? s.language.slice(0, 40) : null,
    network: typeof s.network === "string" ? s.network.slice(0, 80) : null,
    runtime: typeof s.runtime === "number" ? s.runtime : null,
  };
  return JSON.stringify(safe);
}

function normalize(entry: EntryInput) {
  if (typeof entry.showId !== "number" || !Number.isInteger(entry.showId) || entry.showId <= 0) {
    return null;
  }
  return {
    showId: entry.showId,
    status:
      typeof entry.status === "string" && VALID_STATUSES.has(entry.status) ? entry.status : "want",
    rating:
      typeof entry.rating === "number" && entry.rating >= 1 && entry.rating <= 5
        ? Math.round(entry.rating)
        : null,
    currentSeason: Math.max(0, Math.round(entry.currentSeason ?? 1)),
    currentEpisode: Math.max(0, Math.round(entry.currentEpisode ?? 0)),
    totalEpisodes: Math.max(0, Math.round(entry.totalEpisodes ?? 0)),
    note: typeof entry.note === "string" ? entry.note.slice(0, 2000) : "",
    showJson: sanitizeSnapshot(entry.show),
    updatedAt: new Date(),
  };
}

export async function GET() {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Sign in first." }, { status: 401 });

  const items = await db.watchlistItem.findMany({
    where: { userId: user.id },
    orderBy: { updatedAt: "desc" },
  });

  return NextResponse.json({
    entries: items.map((i) => {
      let show: unknown = null;
      try {
        show = JSON.parse(i.showJson || "{}");
      } catch {
        show = null;
      }
      return {
        showId: i.showId,
        status: i.status,
        rating: i.rating,
        currentSeason: i.currentSeason,
        currentEpisode: i.currentEpisode,
        totalEpisodes: i.totalEpisodes,
        note: i.note,
        show: show && (show as { id?: unknown }).id ? show : null,
        addedAt: i.createdAt.toISOString(),
        updatedAt: i.updatedAt.toISOString(),
      };
    }),
  });
}

export async function PUT(req: NextRequest) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Sign in first." }, { status: 401 });

  let body: { entries?: EntryInput[] };
  try {
    body = (await req.json()) as { entries?: EntryInput[] };
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  const entries = Array.isArray(body.entries) ? body.entries.slice(0, 500) : [];
  let applied = 0;

  for (const raw of entries) {
    const entry = normalize(raw);
    if (!entry) continue;

    const existing = await db.watchlistItem.findUnique({
      where: { userId_showId: { userId: user.id, showId: entry.showId } },
    });

    if (existing) {
      // Conflict-safe: only apply when the incoming edit is newer.
      const incoming = typeof raw.updatedAt === "string" ? Date.parse(raw.updatedAt) : NaN;
      const current = existing.updatedAt.getTime();
      if (Number.isFinite(incoming) && incoming > current) {
        await db.watchlistItem.update({ where: { id: existing.id }, data: entry });
        applied++;
      }
    } else {
      await db.watchlistItem.create({ data: { userId: user.id, ...entry } });
      applied++;
    }
  }

  return NextResponse.json({ ok: true, applied });
}

export async function DELETE(req: NextRequest) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Sign in first." }, { status: 401 });

  const showId = Number(req.nextUrl.searchParams.get("showId"));
  if (!Number.isInteger(showId) || showId <= 0) {
    return NextResponse.json({ error: "Valid showId required." }, { status: 400 });
  }

  await db.watchlistItem.deleteMany({ where: { userId: user.id, showId } });
  return NextResponse.json({ ok: true });
}
