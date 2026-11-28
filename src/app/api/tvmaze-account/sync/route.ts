import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getSessionUser } from "@/lib/auth-server";
import { clientKey, rateLimit } from "@/lib/rate-limit";
import {
  importFromTvmaze,
  pushToTvmaze,
  TvmazeAccountError,
} from "@/lib/tvmaze-account";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * POST /api/tvmaze-account/sync { direction: "import" | "push" }
 *
 * import → pull followed shows, watched progress and votes from TVMaze into
 *          the signed-in user's Strymiq watchlist (additive; never removes).
 * push   → follow locally-tracked shows on TVMaze and scrobble episodes up to
 *          each show's local progress pointer (writes to the TVmaze account).
 *
 * Syncs are rate-limited and paced to respect TVMaze's ~20 calls / 10s
 * guidance, so a large push can take a little while.
 */

export async function POST(req: NextRequest) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Sign in first." }, { status: 401 });

  // Syncs do real upstream work — keep them expensive to spam.
  if (!rateLimit(clientKey(req, "tvmaze-sync"), 5, 600_000)) {
    return NextResponse.json(
      { error: "Sync is limited to 5 runs every 10 minutes. Try again later." },
      { status: 429 },
    );
  }

  let body: { direction?: string };
  try {
    body = (await req.json()) as { direction?: string };
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  const direction = body.direction === "push" ? "push" : body.direction === "import" ? "import" : null;
  if (!direction) {
    return NextResponse.json(
      { error: 'Unknown direction — use "import" or "push".' },
      { status: 400 },
    );
  }

  const link = await db.tvmazeLink.findUnique({ where: { userId: user.id } });
  if (!link) {
    return NextResponse.json(
      { error: "Connect your TVmaze account first." },
      { status: 400 },
    );
  }

  const creds = { username: link.username, apiKey: link.apiKey };

  try {
    const summary =
      direction === "import"
        ? await importFromTvmaze(user.id, creds)
        : await pushToTvmaze(user.id, creds);

    await db.tvmazeLink.update({
      where: { userId: user.id },
      data: { lastSyncAt: new Date(), lastSyncJson: JSON.stringify(summary) },
    });

    return NextResponse.json({ ok: true, summary });
  } catch (err) {
    if (err instanceof TvmazeAccountError) {
      if (err.status === 401) {
        return NextResponse.json(
          { error: "TVMaze rejected the stored credentials — reconnect your account below." },
          { status: 401 },
        );
      }
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json({ error: "The sync failed unexpectedly. Try again." }, { status: 500 });
  }
}
