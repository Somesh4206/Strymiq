import "server-only";
import { isValidR2Key, isSafeHttpsUrl } from "@/lib/video-rights";

/**
 * Cloudflare R2 public delivery resolution (server-only).
 *
 * Production: R2_PUBLIC_BASE_URL is the public endpoint that fronts the
 * bucket — ideally a custom domain, or an R2-bound Worker / r2.dev URL for
 * development. The manifest key stored in VideoAsset becomes
 * `${R2_PUBLIC_BASE_URL}/${key}`.
 *
 * Development (documented fallback): with no base URL configured and
 * NODE_ENV !== production, keys resolve site-relative to /hls/<key>, which
 * mirrors the exact same HLS pack shape from public/hls/ — letting the full
 * FFmpeg→HLS→player pipeline be exercised locally before any bucket exists.
 */

export class R2Error extends Error {
  status: number;
  constructor(message: string, status = 503) {
    super(message);
    this.name = "R2Error";
    this.status = status;
  }
}

export interface R2Playback {
  manifestUrl: string;
  expiresAt: string | null;
  signed: boolean;
}

export function buildR2PlaybackUrl(manifestKey: string): R2Playback {
  if (!isValidR2Key(manifestKey)) {
    throw new R2Error("This video has an invalid storage reference.", 500);
  }
  const base = (process.env.R2_PUBLIC_BASE_URL ?? "").trim();
  if (base) {
    if (!isSafeHttpsUrl(base)) {
      throw new R2Error("R2_PUBLIC_BASE_URL is not a valid public URL.", 500);
    }
    const url = `${base.replace(/\/+$/, "")}/${manifestKey}`;
    return { manifestUrl: url, expiresAt: null, signed: false };
  }
  if (process.env.NODE_ENV !== "production") {
    // Dev pipeline exerciser — the pack exists under public/hls/.
    return { manifestUrl: `/hls/${manifestKey}`, expiresAt: null, signed: false };
  }
  throw new R2Error(
    "Video streaming is not configured on this server yet (R2 delivery endpoint missing).",
    503,
  );
}
