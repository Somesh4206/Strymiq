import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getSessionUser } from "@/lib/auth-server";
import { clientKey, rateLimit } from "@/lib/rate-limit";
import {
  maskKey,
  summaryFromJson,
  validateTvmazeCredentials,
} from "@/lib/tvmaze-account";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * TVMaze Premium account link.
 *   GET    /api/tvmaze-account            → connection status (masked key)
 *   POST   /api/tvmaze-account            → connect { username, apiKey? }
 *   DELETE /api/tvmaze-account            → disconnect
 *
 * The API key is stored server-side only (TvmazeLink) and never returned —
 * responses expose a masked hint like "HQ6s…Xnn".
 */

const PROVISIONED_KEY_ID = "tvmaze:provisioned-key";
const USERNAME_RE = /^[A-Za-z0-9_.-]{1,60}$/;
const APIKEY_RE = /^[A-Za-z0-9_.-]{10,80}$/;

async function readProvisionedKey(): Promise<string | null> {
  const row = await db.appSetting.findUnique({ where: { key: PROVISIONED_KEY_ID } });
  return row?.value?.trim() || null;
}

export async function GET() {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Sign in first." }, { status: 401 });

  const link = await db.tvmazeLink.findUnique({ where: { userId: user.id } });
  const provisioned = await readProvisionedKey();

  return NextResponse.json({
    connected: Boolean(link),
    username: link?.username ?? null,
    keyHint: link ? maskKey(link.apiKey) : null,
    connectedAt: link?.connectedAt?.toISOString() ?? null,
    lastSyncAt: link?.lastSyncAt?.toISOString() ?? null,
    lastSync: link ? summaryFromJson(link.lastSyncJson) : null,
    provisionedKeyHint: provisioned ? maskKey(provisioned) : null,
  });
}

export async function POST(req: NextRequest) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Sign in first." }, { status: 401 });

  if (!rateLimit(clientKey(req, "tvmaze-connect"), 10)) {
    return NextResponse.json({ error: "Too many attempts. Try again in a minute." }, { status: 429 });
  }

  let body: { username?: string; apiKey?: string };
  try {
    body = (await req.json()) as { username?: string; apiKey?: string };
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  const username = (body.username ?? "").trim();
  if (!USERNAME_RE.test(username)) {
    return NextResponse.json(
      { error: "Enter your TVmaze username (letters, digits, dots, dashes or underscores).", field: "username" },
      { status: 400 },
    );
  }

  const suppliedKey = (body.apiKey ?? "").trim();
  let apiKey = suppliedKey;
  if (!apiKey) {
    apiKey = (await readProvisionedKey()) ?? "";
  }
  if (!APIKEY_RE.test(apiKey)) {
    return NextResponse.json(
      { error: "Paste your TVmaze API key (from your TVmaze dashboard), or leave it blank to use the key on file.", field: "apiKey" },
      { status: 400 },
    );
  }

  // Ask TVmaze before persisting anything.
  try {
    const { followsCount } = await validateTvmazeCredentials({ username, apiKey });
    const link = await db.tvmazeLink.upsert({
      where: { userId: user.id },
      update: { username, apiKey, lastSyncAt: null, lastSyncJson: "{}" },
      create: { userId: user.id, username, apiKey },
    });
    return NextResponse.json({
      connected: true,
      username: link.username,
      keyHint: maskKey(link.apiKey),
      followsCount,
    });
  } catch (err) {
    const status = err instanceof Error && "status" in err ? Number((err as { status: number }).status) : 502;
    const message = err instanceof Error ? err.message : "Could not reach TVmaze.";
    return NextResponse.json({ error: message }, { status: Number.isFinite(status) && status >= 400 ? status : 502 });
  }
}

export async function DELETE() {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Sign in first." }, { status: 401 });

  await db.tvmazeLink.deleteMany({ where: { userId: user.id } });
  return NextResponse.json({ ok: true, connected: false });
}
