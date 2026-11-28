/**
 * Playback authorization: resolves a media item from Strymiq's own database,
 * enforces the rights + asset policy, and constructs the provider playback
 * details. The browser never supplies a provider identifier — it only ever
 * names a mediaId, and every trust decision happens here.
 *
 *   R2               → HLS manifest URL from the public delivery endpoint
 *   INTERNET_ARCHIVE → official archive.org embed URL (identifier resolved
 *                      server-side from our database, hosts allowlisted)
 */

import "server-only";
import { db } from "@/lib/db";
import { buildR2PlaybackUrl } from "@/lib/r2";
import {
  ASSET_ROLE,
  buildIaDetailsUrl,
  buildIaEmbedUrl,
  checkPlayable,
  isValidIaIdentifier,
  VIDEO_PROVIDER,
  type AssetSubject,
} from "@/lib/video-rights";
import type { PlaybackAuthorization, PlaybackProgressDto } from "@/lib/types";

export type PlaybackUser = { id: string } | null;
export type PlaybackVariant = "main" | "trailer";

export type AuthorizationResult =
  | { ok: true; body: PlaybackAuthorization }
  | { ok: false; status: number; error: string };

const MEDIA_ID_MAX = 64;

function toProgressDto(row: {
  mediaItemId: string;
  positionSeconds: number;
  durationSeconds: number;
  completed: boolean;
  updatedAt: Date;
}): PlaybackProgressDto {
  return {
    mediaItemId: row.mediaItemId,
    positionSeconds: row.positionSeconds,
    durationSeconds: row.durationSeconds,
    completed: row.completed,
    updatedAt: row.updatedAt.toISOString(),
  };
}

/**
 * Full authorization + playback info for one media item.
 *
 * variant "main" (default) authorizes the feature asset; "trailer" authorizes
 * the in-platform preview cut. Both run through identical rights checks — a
 * trailer never bypasses review.
 *
 * Rules enforced (in order):
 *   1. mediaId must be a sane identifier            → 400
 *   2. media item must exist in our DB             → 404
 *   3. rights must be approved                     → 403
 *   4. the requested READY asset must exist        → 404/409/400
 *   5. provider delivery must be configured        → 503
 * Progress is attached for signed-in users (public-domain playback itself
 * is public; personalized resume data is not). Trailers skip progress — they
 * are short previews, not resumable features.
 */
export async function authorizePlayback(
  mediaId: string,
  user: PlaybackUser,
  variant: PlaybackVariant = "main",
): Promise<AuthorizationResult> {
  const id = mediaId.trim();
  if (!id || id.length > MEDIA_ID_MAX) {
    return { ok: false, status: 400, error: "A valid mediaId is required." };
  }

  const media = await db.mediaItem.findUnique({
    where: { id },
    include: { videoAssets: true, rights: true },
  });
  if (!media) {
    return { ok: false, status: 404, error: "Media not found." };
  }

  const assets: AssetSubject[] = media.videoAssets.map((a) => ({
    provider: a.provider,
    status: a.status,
    isPrimary: a.isPrimary,
    role: a.role,
  }));
  const decision = checkPlayable(media.rights, assets, variant);
  if (!decision.ok) {
    return { ok: false, status: decision.status, error: decision.error };
  }
  // Trailer requests explicitly pick the TRAILER-role asset (checkPlayable
  // already rejected the request when none exists); main requests keep the
  // legacy behaviour (primary asset, falling back to the first row).
  const asset =
    variant === "trailer"
      ? media.videoAssets.find((a) => a.role === ASSET_ROLE.TRAILER)!
      : (media.videoAssets.find((a) => a.isPrimary) ?? media.videoAssets[0]!);

  let playback: PlaybackAuthorization["playback"];
  if (asset.provider === VIDEO_PROVIDER.INTERNET_ARCHIVE) {
    if (!isValidIaIdentifier(asset.providerUid)) {
      return {
        ok: false,
        status: 500,
        error: "This video has an invalid provider reference.",
      };
    }
    playback = {
      provider: VIDEO_PROVIDER.INTERNET_ARCHIVE,
      manifestUrl: null,
      embedUrl: buildIaEmbedUrl(asset.providerUid),
      sourceUrl: buildIaDetailsUrl(asset.providerUid),
      expiresAt: null,
      signed: false,
    };
  } else if (asset.provider === VIDEO_PROVIDER.R2) {
    let r2;
    try {
      r2 = buildR2PlaybackUrl(asset.providerUid);
    } catch (err) {
      const status = err instanceof Error && "status" in err ? Number(err.status) || 502 : 502;
      const message = err instanceof Error ? err.message : "Playback could not be prepared.";
      return { ok: false, status, error: message };
    }
    playback = {
      provider: VIDEO_PROVIDER.R2,
      manifestUrl: r2.manifestUrl,
      embedUrl: null,
      sourceUrl: null,
      expiresAt: r2.expiresAt,
      signed: r2.signed,
    };
  } else {
    return { ok: false, status: 400, error: "This media uses an unsupported video provider." };
  }

  let progress: PlaybackProgressDto | null = null;
  // Trailers are short previews — never resumable, so no progress row is read.
  if (user && variant === "main") {
    const row = await db.playbackProgress.findUnique({
      where: { userId_mediaItemId: { userId: user.id, mediaItemId: media.id } },
    });
    if (row) progress = toProgressDto(row);
  }

  return {
    ok: true,
    body: {
      mediaId: media.id,
      status: "READY",
      variant,
      media: {
        kind: media.kind,
        title: media.title,
        posterUrl: media.posterUrl,
        releaseYear: media.releaseYear,
        seasonNumber: media.seasonNumber,
        episodeNumber: media.episodeNumber,
        tvmazeShowId: media.tvmazeShowId,
      },
      playback,
      progress,
    },
  };
}

export { toProgressDto };
