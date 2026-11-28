import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getSessionUser } from "@/lib/auth-server";
import { maybeAutoHide } from "@/lib/moderation";
import { clientKey, rateLimit } from "@/lib/rate-limit";
import { clampText } from "@/utils/validation";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const TARGET_TYPES = new Set(["review", "comment", "list"]);

/**
 * POST /api/reports — flag user-generated content. After enough distinct
 * reports, reviews/comments are automatically hidden (basic moderation).
 */
export async function POST(req: NextRequest) {
  const me = await getSessionUser();
  if (!me) return NextResponse.json({ error: "Sign in first." }, { status: 401 });
  if (!rateLimit(clientKey(req, "reports"), 12, 60_000)) {
    return NextResponse.json({ error: "Too many reports." }, { status: 429 });
  }

  let body: { targetType?: string; targetId?: string; reason?: string };
  try {
    body = (await req.json()) as typeof body;
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  const targetType = body.targetType ?? "";
  const targetId = body.targetId ?? "";
  if (!TARGET_TYPES.has(targetType) || !targetId) {
    return NextResponse.json({ error: "Invalid report target." }, { status: 400 });
  }

  const reason = clampText(body.reason, 300) || "other";

  const duplicate = await db.report.findFirst({
    where: { reporterId: me.id, targetType, targetId },
    select: { id: true },
  });
  if (duplicate) {
    return NextResponse.json({ ok: true, alreadyReported: true });
  }

  await db.report.create({ data: { reporterId: me.id, targetType, targetId, reason } });
  await maybeAutoHide(targetType as "review" | "comment" | "list", targetId);

  return NextResponse.json({ ok: true });
}
