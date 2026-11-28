import "server-only";
import type { MediaItem, MediaRights, VideoAsset } from "@prisma/client";
import type { MovieDetailsDto, MovieSummaryDto, AssetStatusDto } from "@/lib/types";
import { isPublishable } from "@/lib/video-rights";

/**
 * Shared mapping from Prisma rows onto the public movie-catalogue DTOs.
 * Catalogue endpoints only ever expose items whose MediaRights record is
 * approved — the query layer filters on the rights relation first.
 */

type MediaWithRelations = MediaItem & {
  videoAssets: VideoAsset[];
  rights: MediaRights | null;
};

function primaryAsset(media: MediaWithRelations): VideoAsset | null {
  return media.videoAssets.find((a) => a.isPrimary) ?? media.videoAssets[0] ?? null;
}

function assetStatusOf(asset: VideoAsset | null): AssetStatusDto {
  if (!asset) return "NONE";
  if (asset.status === "READY" || asset.status === "ERROR" || asset.status === "PROCESSING") {
    return asset.status;
  }
  return "PROCESSING";
}

export function toMovieSummary(media: MediaWithRelations): MovieSummaryDto {
  const asset = primaryAsset(media);
  const trailer = media.videoAssets.find(
    (a) => a.role === "TRAILER" && a.status === "READY",
  );
  return {
    id: media.id,
    title: media.title,
    posterUrl: media.posterUrl,
    releaseYear: media.releaseYear,
    licenseLabel: media.rights?.licenseName ?? "",
    durationSeconds: asset?.durationSeconds ?? 0,
    playable:
      isPublishable(media.rights) && asset !== null && asset.status === "READY",
    trailerAvailable: isPublishable(media.rights) && trailer != null,
    assetStatus: assetStatusOf(asset),
  };
}

export function toMovieDetails(media: MediaWithRelations): MovieDetailsDto {
  return {
    ...toMovieSummary(media),
    description: media.description,
    rightsEvidenceUrl: media.rights?.evidenceUrl ?? "",
  };
}
