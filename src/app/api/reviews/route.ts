import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getSessionUser } from "@/lib/auth-server";
import { clientKey, rateLimit } from "@/lib/rate-limit";
import { clampText, validateRating } from "@/utils/validation";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * Reviews with likes, comments, spoiler flags and report-based moderation.
 *
 *  GET    /api/reviews?showId=…        → reviews for a show (+ my likes)
 *  GET    /api/reviews?userId=…        → a user's public reviews
 *  GET    /api/reviews?feed=1          → reviews by people I follow
 *  GET    /api/reviews?reviewId=…      → single review incl. comments
 *  POST   /api/reviews {action}        → create | update | like | comment | delete
 */

interface ReviewDto {
  id: string;
  userId: string;
  username: string;
  avatarUrl: string;
  showId: number;
  showName?: string;
  rating: number;
  text: string;
  spoiler: boolean;
  hidden: boolean;
  createdAt: string;
  likeCount: number;
  likedByMe: boolean;
  commentCount: number;
  comments?: {
    id: string;
    userId: string;
    username: string;
    avatarUrl: string;
    text: string;
    createdAt: string;
  }[];
}

async function loadComments(reviewId: string) {
  const rows = await db.reviewComment.findMany({
    where: { reviewId, hidden: false },
    include: { user: true },
    orderBy: { createdAt: "asc" },
    take: 100,
  });
  return rows.map((c) => ({
    id: c.id,
    userId: c.userId,
    username: c.user.username,
    avatarUrl: c.user.avatarUrl,
    text: c.text,
    createdAt: c.createdAt.toISOString(),
  }));
}

async function decorate(rows: Awaited<ReturnType<typeof loadReviews>>, meId: string | null): Promise<ReviewDto[]> {
  const reviewIds = rows.map((r) => r.id);
  const [likes, comments, myLikes] = await Promise.all([
    db.reviewLike.groupBy({ by: ["reviewId"], where: { reviewId: { in: reviewIds } }, _count: true }),
    db.reviewComment.groupBy({
      by: ["reviewId"],
      where: { reviewId: { in: reviewIds }, hidden: false },
      _count: true,
    }),
    meId
      ? db.reviewLike.findMany({ where: { userId: meId, reviewId: { in: reviewIds } }, select: { reviewId: true } })
      : Promise.resolve([] as { reviewId: string }[]),
  ]);

  const likeMap = new Map(likes.map((l) => [l.reviewId, l._count]));
  const commentMap = new Map(comments.map((c) => [c.reviewId, c._count]));
  const mine = new Set(myLikes.map((l) => l.reviewId));

  return rows.map((r) => ({
    id: r.id,
    userId: r.userId,
    username: r.user.username,
    avatarUrl: r.user.avatarUrl,
    showId: r.showId,
    rating: r.rating,
    text: r.text,
    spoiler: r.spoiler,
    hidden: r.hidden,
    createdAt: r.createdAt.toISOString(),
    likeCount: likeMap.get(r.id) ?? 0,
    likedByMe: mine.has(r.id),
    commentCount: commentMap.get(r.id) ?? 0,
  }));
}

async function loadReviews(where: NonNullable<Parameters<typeof db.review.findMany>[0]>["where"]) {
  return db.review.findMany({
    where,
    include: { user: true },
    orderBy: { createdAt: "desc" },
    take: 30,
  });
}

export async function GET(req: NextRequest) {
  const sp = req.nextUrl.searchParams;
  const me = await getSessionUser();

  const showId = sp.get("showId");
  const userId = sp.get("userId");
  const reviewId = sp.get("reviewId");
  const feed = sp.get("feed");

  let where: NonNullable<Parameters<typeof db.review.findMany>[0]>["where"];

  if (reviewId) {
    const row = await db.review.findUnique({ where: { id: reviewId }, include: { user: true } });
    if (!row || row.hidden) {
      return NextResponse.json({ error: "Review not found." }, { status: 404 });
    }
    const [dto] = await decorate([row], me?.id ?? null);
    return NextResponse.json({ reviews: [{ ...dto, comments: await loadComments(reviewId) }] });
  }

  if (feed) {
    if (!me) return NextResponse.json({ error: "Sign in first." }, { status: 401 });
    const follows = await db.follow.findMany({
      where: { followerId: me.id },
      select: { followingId: true },
    });
    where = { userId: { in: follows.map((f) => f.followingId) }, hidden: false };
  } else if (showId && Number.isInteger(Number(showId))) {
    where = { showId: Number(showId), hidden: false };
  } else if (userId) {
    where = { userId, hidden: false };
  } else {
    return NextResponse.json({ error: "showId, userId, reviewId or feed is required." }, { status: 400 });
  }

  const rows = await loadReviews(where);
  return NextResponse.json({ reviews: await decorate(rows, me?.id ?? null) });
}

interface ReviewBody {
  action?: string;
  reviewId?: string;
  showId?: number;
  rating?: number;
  text?: string;
  spoiler?: boolean;
}

export async function POST(req: NextRequest) {
  const me = await getSessionUser();
  if (!me) return NextResponse.json({ error: "Sign in first." }, { status: 401 });
  if (!rateLimit(clientKey(req, "reviews"), 30, 60_000)) {
    return NextResponse.json({ error: "Slow down a little." }, { status: 429 });
  }

  let body: ReviewBody;
  try {
    body = (await req.json()) as ReviewBody;
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  switch (body.action) {
    case "save": {
      const showId = Number(body.showId);
      if (!Number.isInteger(showId) || showId <= 0) {
        return NextResponse.json({ error: "Valid showId required." }, { status: 400 });
      }
      const ratingIssue = validateRating(body.rating);
      if (ratingIssue || typeof body.rating !== "number") {
        return NextResponse.json(
          { error: ratingIssue?.message ?? "A 1–5 star rating is required." },
          { status: 400 },
        );
      }
      const text = clampText(body.text, 4000);
      if (text.length < 3) {
        return NextResponse.json({ error: "Reviews need at least a few words." }, { status: 400 });
      }

      const review = await db.review.upsert({
        where: { userId_showId: { userId: me.id, showId } },
        create: {
          userId: me.id,
          showId,
          rating: Math.round(body.rating),
          text,
          spoiler: body.spoiler === true,
        },
        update: {
          rating: Math.round(body.rating),
          text,
          spoiler: body.spoiler === true,
        },
      });
      return NextResponse.json({ ok: true, reviewId: review.id });
    }

    case "like": {
      if (!body.reviewId) {
        return NextResponse.json({ error: "reviewId required." }, { status: 400 });
      }
      const review = await db.review.findUnique({ where: { id: body.reviewId } });
      if (!review) return NextResponse.json({ error: "Review not found." }, { status: 404 });

      const existing = await db.reviewLike.findUnique({
        where: { userId_reviewId: { userId: me.id, reviewId: body.reviewId } },
      });
      if (existing) {
        await db.reviewLike.delete({ where: { id: existing.id } });
        return NextResponse.json({ liked: false });
      }
      await db.reviewLike.create({ data: { userId: me.id, reviewId: body.reviewId } });
      return NextResponse.json({ liked: true });
    }

    case "comment": {
      if (!body.reviewId) {
        return NextResponse.json({ error: "reviewId required." }, { status: 400 });
      }
      const text = clampText(body.text, 1000);
      if (text.length < 1) {
        return NextResponse.json({ error: "Comment cannot be empty." }, { status: 400 });
      }
      const review = await db.review.findUnique({ where: { id: body.reviewId } });
      if (!review) return NextResponse.json({ error: "Review not found." }, { status: 404 });

      const comment = await db.reviewComment.create({
        data: { userId: me.id, reviewId: body.reviewId, text },
      });
      return NextResponse.json({ ok: true, commentId: comment.id });
    }

    case "delete": {
      if (!body.reviewId) {
        return NextResponse.json({ error: "reviewId required." }, { status: 400 });
      }
      const review = await db.review.findUnique({ where: { id: body.reviewId } });
      if (!review || review.userId !== me.id) {
        return NextResponse.json({ error: "You can only delete your own review." }, { status: 403 });
      }
      await db.review.delete({ where: { id: body.reviewId } });
      return NextResponse.json({ ok: true });
    }

    default:
      return NextResponse.json({ error: "Unknown review action." }, { status: 400 });
  }
}
