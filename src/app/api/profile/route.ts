import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getSessionUser } from "@/lib/auth-server";
import { toAuthUser } from "@/lib/user-dto";
import { clampText, validateUsername } from "@/utils/validation";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

interface ProfileBody {
  username?: string;
  bio?: string;
  avatarUrl?: string;
  isPublic?: boolean;
  prefs?: Record<string, unknown>;
}

const MAX_GENRES = 24;

/** PATCH /api/profile — update own profile and/or preference settings. */
export async function PATCH(req: NextRequest) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Sign in first." }, { status: 401 });

  let body: ProfileBody;
  try {
    body = (await req.json()) as ProfileBody;
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  const data: Record<string, unknown> = {};

  if (typeof body.username === "string" && body.username.toLowerCase() !== user.username) {
    const issue = validateUsername(body.username);
    if (issue) return NextResponse.json({ error: issue.message, field: "username" }, { status: 400 });
    const clash = await db.user.findUnique({ where: { username: body.username.toLowerCase() } });
    if (clash) {
      return NextResponse.json({ error: "Username already taken.", field: "username" }, { status: 409 });
    }
    data.username = body.username.toLowerCase();
  }

  if (typeof body.bio === "string") data.bio = clampText(body.bio, 500);
  if (typeof body.avatarUrl === "string") {
    const url = body.avatarUrl.trim();
    if (url && !/^https:\/\//i.test(url)) {
      return NextResponse.json({ error: "Avatar must be an https:// URL.", field: "avatarUrl" }, { status: 400 });
    }
    data.avatarUrl = url.slice(0, 500);
  }
  if (typeof body.isPublic === "boolean") data.isPublic = body.isPublic;

  if (body.prefs && typeof body.prefs === "object") {
    // Re-validate the prefs payload and persist as JSON (stored server-side only).
    const p = body.prefs;
    const safe = {
      favoriteGenres: Array.isArray(p.favoriteGenres)
        ? p.favoriteGenres.filter((g): g is string => typeof g === "string").slice(0, MAX_GENRES)
        : [],
      excludedGenres: Array.isArray(p.excludedGenres)
        ? p.excludedGenres.filter((g): g is string => typeof g === "string").slice(0, MAX_GENRES)
        : [],
      preferredLanguage: typeof p.preferredLanguage === "string" ? p.preferredLanguage.slice(0, 40) : "",
      minRating:
        typeof p.minRating === "number" ? Math.min(10, Math.max(0, p.minRating)) : 0,
      onlyCompleted: p.onlyCompleted === true,
      notifications: {
        newEpisodes: (p.notifications as Record<string, unknown> | undefined)?.newEpisodes !== false,
        premieres: (p.notifications as Record<string, unknown> | undefined)?.premieres !== false,
        email: (p.notifications as Record<string, unknown> | undefined)?.email === true,
      },
    };
    data.prefsJson = JSON.stringify(safe);
  }

  if (Object.keys(data).length === 0) {
    return NextResponse.json({ user: toAuthUser(user) });
  }

  const updated = await db.user.update({ where: { id: user.id }, data });
  return NextResponse.json({ user: toAuthUser(updated) });
}
