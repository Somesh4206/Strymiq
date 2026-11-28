import { NextRequest, NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth-server";
import { clientKey, rateLimit } from "@/lib/rate-limit";
import { clearJellyfinConfig, describeJellyfin, saveJellyfinConfig } from "@/lib/jellyfin";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * Jellyfin streaming-source configuration (operator-level, stored globally).
 *
 *   GET    → status snapshot (config resolution + live probe + episode count)
 *   POST   → validate + live-test + persist { baseUrl, apiKey } (signed-in only;
 *            a config is only saved when the server accepts the key)
 *   DELETE → remove the stored config (signed-in only; env config survives)
 *
 * The API key is stored server-side only; responses expose a masked hint.
 * Status responses include live probe output — never cached.
 */

const NO_STORE = { "Cache-Control": "no-store" } as const;

export async function GET(req: NextRequest) {
  if (!rateLimit(clientKey(req, "jellyfin-status"), 30)) {
    return NextResponse.json({ error: "Too many requests." }, { status: 429, headers: NO_STORE });
  }
  const status = await describeJellyfin();
  return NextResponse.json(status, { headers: NO_STORE });
}

export async function POST(req: NextRequest) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json(
      { error: "Sign in to manage the streaming source." },
      { status: 403, headers: NO_STORE },
    );
  }
  if (!rateLimit(clientKey(req, "jellyfin-save"), 10)) {
    return NextResponse.json({ error: "Too many attempts. Wait a minute." }, { status: 429, headers: NO_STORE });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400, headers: NO_STORE });
  }
  const { baseUrl, apiKey } = (body ?? {}) as { baseUrl?: unknown; apiKey?: unknown };
  if (typeof baseUrl !== "string" || typeof apiKey !== "string") {
    return NextResponse.json(
      { error: "Both baseUrl and apiKey are required." },
      { status: 400, headers: NO_STORE },
    );
  }

  const result = await saveJellyfinConfig(baseUrl, apiKey);
  if (!result.ok) {
    return NextResponse.json({ error: result.error }, { status: 400, headers: NO_STORE });
  }
  return NextResponse.json(result.status, { headers: NO_STORE });
}

export async function DELETE(req: NextRequest) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json(
      { error: "Sign in to manage the streaming source." },
      { status: 403, headers: NO_STORE },
    );
  }
  if (!rateLimit(clientKey(req, "jellyfin-clear"), 10)) {
    return NextResponse.json({ error: "Too many attempts." }, { status: 429, headers: NO_STORE });
  }
  const status = await clearJellyfinConfig();
  return NextResponse.json(status, { headers: NO_STORE });
}
