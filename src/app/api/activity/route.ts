import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getSessionUser } from "@/lib/auth-server";
import type { ActivityItem } from "@/lib/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * GET /api/activity — a lightweight feed of what the people you follow
 * are doing: reviews, list activity, and new follows.
 */
export async function GET() {
  const me = await getSessionUser();
  if (!me) return NextResponse.json({ error: "Sign in first." }, { status: 401 });

  const follows = await db.follow.findMany({
    where: { followerId: me.id },
    select: { followingId: true },
  });
  const followingIds = follows.map((f) => f.followingId);

  if (followingIds.length === 0) return NextResponse.json({ activity: [] });

  const [reviews, listItems, newFollows] = await Promise.all([
    db.review.findMany({
      where: { userId: { in: followingIds }, hidden: false },
      include: { user: { select: { id: true, username: true, avatarUrl: true } } },
      orderBy: { createdAt: "desc" },
      take: 15,
    }),
    db.showListItem.findMany({
      where: { list: { userId: { in: followingIds }, isPublic: true } },
      include: {
        list: { select: { id: true, title: true, userId: true } },
      },
      orderBy: { addedAt: "desc" },
      take: 15,
    }),
    db.follow.findMany({
      where: { followerId: { in: followingIds } },
      include: {
        follower: { select: { id: true, username: true, avatarUrl: true } },
        following: { select: { id: true, username: true } },
      },
      orderBy: { createdAt: "desc" },
      take: 10,
    }),
  ]);

  // Hydrate usernames for list item owners.
  const ownerIds = [...new Set(listItems.map((li) => li.list.userId))];
  const owners = await db.user.findMany({
    where: { id: { in: ownerIds } },
    select: { id: true, username: true, avatarUrl: true },
  });
  const ownerMap = new Map(owners.map((o) => [o.id, o]));

  const items: ActivityItem[] = [
    ...reviews.map((r) => ({
      id: `review:${r.id}`,
      kind: "review" as const,
      actorId: r.user.id,
      actorName: r.user.username,
      actorAvatar: r.user.avatarUrl,
      createdAt: r.createdAt.toISOString(),
      showId: r.showId,
      detail: `${r.rating}/5`,
    })),
    ...listItems.map((li) => {
      const owner = ownerMap.get(li.list.userId);
      return {
        id: `list_item:${li.id}`,
        kind: "list_item" as const,
        actorId: li.list.userId,
        actorName: owner?.username ?? "someone",
        actorAvatar: owner?.avatarUrl ?? "",
        createdAt: li.addedAt.toISOString(),
        showId: li.showId,
        listId: li.list.id,
        listTitle: li.list.title,
      };
    }),
    ...newFollows.map((f) => ({
      id: `follow:${f.id}`,
      kind: "follow" as const,
      actorId: f.follower.id,
      actorName: f.follower.username,
      actorAvatar: f.follower.avatarUrl,
      createdAt: f.createdAt.toISOString(),
      detail: f.following.username,
    })),
  ];

  items.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  return NextResponse.json({ activity: items.slice(0, 40) });
}
