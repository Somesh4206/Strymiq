import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getSessionUser } from "@/lib/auth-server";
import { toPublicUser } from "@/lib/user-dto";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * GET /api/users?q=name[&following=me] — user directory for discovery/follow.
 * Returns public profiles with lightweight stats.
 */
export async function GET(req: NextRequest) {
  const sp = req.nextUrl.searchParams;

  // Single-user lookup: /api/users?id=…
  const id = sp.get("id");
  if (id) {
    const found = await db.user.findUnique({
      where: { id },
      select: {
        id: true,
        username: true,
        bio: true,
        avatarUrl: true,
        isPublic: true,
        createdAt: true,
        _count: {
          select: { followsRecv: true, reviews: true, lists: { where: { isPublic: true } } },
        },
      },
    });
    if (!found || !found.isPublic) {
      return NextResponse.json({ user: null });
    }
    const me = await getSessionUser();
    const followedByMe = me
      ? Boolean(
          await db.follow.findUnique({
            where: { followerId_followingId: { followerId: me.id, followingId: found.id } },
          }),
        )
      : false;
    return NextResponse.json({
      user: {
        id: found.id,
        username: found.username,
        bio: found.bio,
        avatarUrl: found.avatarUrl,
        isPublic: found.isPublic,
        createdAt: found.createdAt.toISOString(),
        followers: found._count.followsRecv,
        reviews: found._count.reviews,
        publicLists: found._count.lists,
        followedByMe,
      },
    });
  }

  const q = (sp.get("q") ?? "").trim().slice(0, 60);

  const where = q
    ? { username: { contains: q.toLowerCase() }, isPublic: true }
    : { isPublic: true };

  const users = await db.user.findMany({
    where,
    select: {
      id: true,
      username: true,
      bio: true,
      avatarUrl: true,
      isPublic: true,
      createdAt: true,
      _count: {
        select: {
          followsRecv: true,
          reviews: true,
          lists: { where: { isPublic: true } },
        },
      },
    },
    orderBy: { followsRecv: { _count: "desc" } },
    take: 20,
  });

  const me = await getSessionUser();
  const myFollows = me
    ? new Set(
        (
          await db.follow.findMany({
            where: { followerId: me.id },
            select: { followingId: true },
          })
        ).map((f) => f.followingId),
      )
    : new Set<string>();

  return NextResponse.json({
    users: users
      .filter((u) => !me || u.id !== me.id)
      .map((u) => ({
        id: u.id,
        username: u.username,
        bio: u.bio,
        avatarUrl: u.avatarUrl,
        isPublic: u.isPublic,
        createdAt: u.createdAt.toISOString(),
        followers: u._count.followsRecv,
        reviews: u._count.reviews,
        publicLists: u._count.lists,
        followedByMe: myFollows.has(u.id),
      })),
  });
}
