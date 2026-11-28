import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getSessionUser } from "@/lib/auth-server";
import { clientKey, rateLimit } from "@/lib/rate-limit";
import { clampText } from "@/utils/validation";
import type { ShowListDto } from "@/lib/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * Curated public lists.
 *  GET    /api/lists?mine=1 | ?userId=… | ?public=1&q=… | ?listId=…
 *  POST   /api/lists {action: "create" | "update" | "delete" | "add" | "remove", …}
 */

function toDto(
  list: {
    id: string;
    userId: string;
    title: string;
    description: string;
    isPublic: boolean;
    createdAt: Date;
    updatedAt: Date;
    user: { username: string };
    items: { showId: number }[];
  },
): ShowListDto {
  return {
    id: list.id,
    userId: list.userId,
    username: list.user.username,
    title: list.title,
    description: list.description,
    isPublic: list.isPublic,
    createdAt: list.createdAt.toISOString(),
    updatedAt: list.updatedAt.toISOString(),
    itemCount: list.items.length,
    showIds: list.items.map((i) => i.showId),
  };
}

const LIST_INCLUDE = {
  user: { select: { username: true } },
  items: { select: { showId: true }, orderBy: { addedAt: "desc" as const } },
};

export async function GET(req: NextRequest) {
  const sp = req.nextUrl.searchParams;
  const me = await getSessionUser();

  const listId = sp.get("listId");
  if (listId) {
    const list = await db.showList.findUnique({
      where: { id: listId },
      include: LIST_INCLUDE,
    });
    if (!list || (!list.isPublic && list.userId !== me?.id)) {
      return NextResponse.json({ error: "List not found." }, { status: 404 });
    }
    return NextResponse.json({ lists: [toDto(list)] });
  }

  const mine = sp.get("mine");
  const userId = sp.get("userId");
  const q = (sp.get("q") ?? "").trim().slice(0, 60);

  let where: NonNullable<Parameters<typeof db.showList.findMany>[0]>["where"];
  if (mine) {
    if (!me) return NextResponse.json({ error: "Sign in first." }, { status: 401 });
    where = { userId: me.id, ...(q ? { title: { contains: q } } : {}) };
  } else if (userId) {
    where = { userId, isPublic: true, ...(q ? { title: { contains: q } } : {}) };
  } else {
    where = { isPublic: true, ...(q ? { title: { contains: q } } : {}) };
  }

  const lists = await db.showList.findMany({
    where,
    include: LIST_INCLUDE,
    orderBy: { updatedAt: "desc" },
    take: 30,
  });

  return NextResponse.json({ lists: lists.map(toDto) });
}

interface ListBody {
  action?: string;
  listId?: string;
  title?: string;
  description?: string;
  isPublic?: boolean;
  showId?: number;
}

export async function POST(req: NextRequest) {
  const me = await getSessionUser();
  if (!me) return NextResponse.json({ error: "Sign in first." }, { status: 401 });
  if (!rateLimit(clientKey(req, "lists"), 40, 60_000)) {
    return NextResponse.json({ error: "Slow down a little." }, { status: 429 });
  }

  let body: ListBody;
  try {
    body = (await req.json()) as ListBody;
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  const ownList = async (listId: string) => {
    const list = await db.showList.findUnique({ where: { id: listId } });
    return list && list.userId === me.id ? list : null;
  };

  switch (body.action) {
    case "create": {
      const title = clampText(body.title, 120);
      if (title.length < 3) {
        return NextResponse.json({ error: "Give the list a longer title." }, { status: 400 });
      }
      const count = await db.showList.count({ where: { userId: me.id } });
      if (count >= 50) {
        return NextResponse.json({ error: "List limit reached (50)." }, { status: 400 });
      }
      const list = await db.showList.create({
        data: {
          userId: me.id,
          title,
          description: clampText(body.description, 600),
          isPublic: body.isPublic !== false,
        },
      });
      return NextResponse.json({ ok: true, listId: list.id }, { status: 201 });
    }

    case "update": {
      if (!body.listId) return NextResponse.json({ error: "listId required." }, { status: 400 });
      const list = await ownList(body.listId);
      if (!list) return NextResponse.json({ error: "List not found." }, { status: 404 });

      const data: Record<string, unknown> = {};
      if (typeof body.title === "string") {
        const title = clampText(body.title, 120);
        if (title.length < 3) {
          return NextResponse.json({ error: "Give the list a longer title." }, { status: 400 });
        }
        data.title = title;
      }
      if (typeof body.description === "string") data.description = clampText(body.description, 600);
      if (typeof body.isPublic === "boolean") data.isPublic = body.isPublic;

      await db.showList.update({ where: { id: list.id }, data });
      return NextResponse.json({ ok: true });
    }

    case "delete": {
      if (!body.listId) return NextResponse.json({ error: "listId required." }, { status: 400 });
      const list = await ownList(body.listId);
      if (!list) return NextResponse.json({ error: "List not found." }, { status: 404 });
      await db.showList.delete({ where: { id: list.id } });
      return NextResponse.json({ ok: true });
    }

    case "add": {
      if (!body.listId || !Number.isInteger(body.showId) || (body.showId ?? 0) <= 0) {
        return NextResponse.json({ error: "listId and showId required." }, { status: 400 });
      }
      const list = await ownList(body.listId);
      if (!list) return NextResponse.json({ error: "List not found." }, { status: 404 });

      await db.showListItem.upsert({
        where: { listId_showId: { listId: list.id, showId: body.showId! } },
        create: { listId: list.id, showId: body.showId! },
        update: {},
      });
      await db.showList.update({ where: { id: list.id }, data: { updatedAt: new Date() } });
      return NextResponse.json({ ok: true });
    }

    case "remove": {
      if (!body.listId || !Number.isInteger(body.showId)) {
        return NextResponse.json({ error: "listId and showId required." }, { status: 400 });
      }
      const list = await ownList(body.listId);
      if (!list) return NextResponse.json({ error: "List not found." }, { status: 404 });
      await db.showListItem.deleteMany({ where: { listId: list.id, showId: body.showId } });
      return NextResponse.json({ ok: true });
    }

    default:
      return NextResponse.json({ error: "Unknown list action." }, { status: 400 });
  }
}
