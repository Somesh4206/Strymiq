import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getSessionUser } from "@/lib/auth-server";
import { clientKey, rateLimit } from "@/lib/rate-limit";
import { toPublicUser } from "@/lib/user-dto";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * GET  /api/follows?userId=…      → { followers, following } for that user
 * POST /api/follows { userId }    → toggle follow (auth required)
 */

export async function GET(req: NextRequest) {
  const userId = req.nextUrl.searchParams.get("userId") ?? "";
  if (!userId) return NextResponse.json({ error: "userId required." }, { status: 400 });

  const [followers, following] = await Promise.all([
    db.follow.findMany({
      where: { followingId: userId },
      include: { follower: true },
      orderBy: { createdAt: "desc" },
      take: 50,
    }),
    db.follow.findMany({
      where: { followerId: userId },
      include: { following: true },
      orderBy: { createdAt: "desc" },
      take: 50,
    }),
  ]);

  return NextResponse.json({
    followers: followers.map((f) => toPublicUser(f.follower)),
    following: following.map((f) => toPublicUser(f.following)),
  });
}

export async function POST(req: NextRequest) {
  const me = await getSessionUser();
  if (!me) return NextResponse.json({ error: "Sign in first." }, { status: 401 });
  if (!rateLimit(clientKey(req, "follow"), 40, 60_000)) {
    return NextResponse.json({ error: "Slow down a little." }, { status: 429 });
  }

  let body: { userId?: string };
  try {
    body = (await req.json()) as { userId?: string };
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  const targetId = body.userId;
  if (!targetId || targetId === me.id) {
    return NextResponse.json({ error: "Invalid follow target." }, { status: 400 });
  }

  const target = await db.user.findUnique({ where: { id: targetId } });
  if (!target) return NextResponse.json({ error: "User not found." }, { status: 404 });

  const existing = await db.follow.findUnique({
    where: { followerId_followingId: { followerId: me.id, followingId: targetId } },
  });

  if (existing) {
    await db.follow.delete({ where: { id: existing.id } });
    return NextResponse.json({ following: false });
  }

  await db.follow.create({ data: { followerId: me.id, followingId: targetId } });
  return NextResponse.json({ following: true });
}
