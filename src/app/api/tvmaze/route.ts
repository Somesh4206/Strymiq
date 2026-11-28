import { NextRequest, NextResponse } from "next/server";
import { TvmazeError, tvmazeFetch } from "@/lib/tvmaze-server";
import { clientKey, rateLimit } from "@/lib/rate-limit";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * GET /api/tvmaze?path=<allowlisted-path>&<forwarded-params>
 *
 * Server-side proxy for the TVMaze REST API with caching (≤55 min),
 * 429 retry/backoff, and a strict path allowlist. The browser never
 * talks to TVMaze directly — all requests are funneled and deduped here.
 */
export async function GET(req: NextRequest) {
  if (!rateLimit(clientKey(req, "tvmaze"), 240)) {
    return NextResponse.json(
      { error: "Too many requests. Please slow down." },
      { status: 429 },
    );
  }

  const sp = req.nextUrl.searchParams;
  const path = (sp.get("path") ?? "").replace(/^\/+/, "");
  if (!path) {
    return NextResponse.json({ error: "Missing `path` parameter." }, { status: 400 });
  }

  // Clone params minus the routing key.
  const params = new URLSearchParams(sp.toString());
  params.delete("path");

  try {
    const { body, cached } = await tvmazeFetch({ path, params });
    return new NextResponse(body, {
      status: 200,
      headers: {
        "Content-Type": "application/json; charset=utf-8",
        "Cache-Control": "public, max-age=300, stale-while-revalidate=600",
        "X-Strymiq-Cache": cached ? "hit" : "miss",
      },
    });
  } catch (err) {
    if (err instanceof TvmazeError) {
      const payload: Record<string, unknown> = { error: err.message };
      if (err.offline) payload.offline = true;
      return NextResponse.json(payload, { status: err.status });
    }
    return NextResponse.json({ error: "Unexpected upstream error." }, { status: 500 });
  }
}
