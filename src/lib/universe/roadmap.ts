/**
 * Server-side watch-roadmap computation for the Universe Map.
 *
 * Returns the curated roadmap (UniverseRoadmapItem rows) when one exists
 * for the requested focus; otherwise derives one from the connection graph
 * using transparent, explainable rules:
 *
 *   ESSENTIAL   — direct sequels/prequels, post-credit setups, multiverse
 *                 links and strong shared-character edges (CONFIRMED only)
 *   RECOMMENDED — spin-offs, timeline links and confirmed shared characters
 *   OPTIONAL    — cameos, references, easter eggs and anything unverified
 *
 * The focus title itself is included at the end (priority-free) so the
 * roadmap always shows the destination.
 */

import { db } from "@/lib/db";
import type { RoadmapEntryDTO, UniverseMediaDTO } from "@/lib/universe/types";

interface RoadmapMediaRow {
  id: string;
  slug: string;
  title: string;
  kind: string;
  year: number | null;
  endYear: number | null;
  overview: string;
  posterUrl: string;
  accent: string;
  cluster: string;
  releaseOrder: number | null;
  tvmazeShowId: number | null;
  status: string;
}

function toMediaDTO(row: RoadmapMediaRow): UniverseMediaDTO {
  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    kind: row.kind === "SERIES" ? "SERIES" : "MOVIE",
    year: row.year,
    endYear: row.endYear,
    overview: row.overview,
    posterUrl: row.posterUrl,
    accent: row.accent,
    cluster: row.cluster,
    releaseOrder: row.releaseOrder,
    tvmazeShowId: row.tvmazeShowId,
    status:
      row.status === "UPCOMING"
        ? "UPCOMING"
        : row.status === "IN_DEVELOPMENT"
          ? "IN_DEVELOPMENT"
          : "RELEASED",
  };
}

const ESSENTIAL_TYPES = new Set(["SEQUEL", "PREQUEL", "POST_CREDIT", "MULTIVERSE"]);
const RECOMMENDED_TYPES = new Set(["SPINOFF", "TIMELINE", "SHARED_CHARACTER"]);

function derivedPriority(type: string, confidence: string): "ESSENTIAL" | "RECOMMENDED" | "OPTIONAL" {
  if (confidence !== "CONFIRMED") return "OPTIONAL";
  if (ESSENTIAL_TYPES.has(type)) return "ESSENTIAL";
  if (RECOMMENDED_TYPES.has(type)) return "RECOMMENDED";
  return "OPTIONAL";
}

function derivedReason(type: string, label: string): string {
  const FALLBACKS: Record<string, string> = {
    SEQUEL: "Direct story continuation",
    PREQUEL: "Sets up the story",
    POST_CREDIT: "Post-credit scene setup",
    MULTIVERSE: "Multiverse connection",
    SPINOFF: "Spin-off of the storyline",
    TIMELINE: "Connected timeline",
    SHARED_CHARACTER: "Shared characters",
    STORY_REFERENCE: "Referenced story",
    CAMEO: "Cameo appearance",
    EASTER_EGG: "Easter-egg reference",
    FAN_THEORY: "Fan theory",
  };
  const pretty = label || FALLBACKS[type] || "Connected title";
  return `${pretty} (derived from the connection graph).`;
}

export async function computeRoadmap(
  universeId: string,
  focusMediaId: string,
): Promise<RoadmapEntryDTO[]> {
  const [curated, mediaRows, connectionRows] = await Promise.all([
    db.universeRoadmapItem.findMany({
      where: { universeId, focusMediaId },
      orderBy: [{ order: "asc" }],
      include: { media: true },
    }),
    db.universeMedia.findMany({ where: { universeId } }),
    db.universeConnection.findMany({ where: { universeId } }),
  ]);

  const mediaById = new Map(mediaRows.map((m) => [m.id, m]));
  const focus = mediaById.get(focusMediaId);
  if (!focus) return [];

  if (curated.length > 0) {
    const entries = curated
      .filter((item) => item.mediaId !== focusMediaId)
      .map((item) => ({
        media: toMediaDTO(item.media as unknown as RoadmapMediaRow),
        priority:
          item.priority === "ESSENTIAL"
            ? ("ESSENTIAL" as const)
            : item.priority === "OPTIONAL"
              ? ("OPTIONAL" as const)
              : ("RECOMMENDED" as const),
        reason: item.reason,
        order: item.order,
        curated: true,
      }));
    entries.push({
      media: toMediaDTO(focus as unknown as RoadmapMediaRow),
      priority: "ESSENTIAL",
      reason: "The destination title — everything above leads here.",
      order: entries.length,
      curated: true,
    });
    return entries;
  }

  // -- Derive from connections -------------------------------------------------
  const focusSlug = focus.slug;
  const scores = new Map<
    string,
    { priority: "ESSENTIAL" | "RECOMMENDED" | "OPTIONAL"; reason: string }
  >();

  for (const c of connectionRows) {
    let other: string | null = null;
    if (c.fromMediaId === focusMediaId) other = c.toMediaId;
    else if (c.toMediaId === focusMediaId) other = c.fromMediaId;
    if (!other || other === focusMediaId) continue;

    const priority = derivedPriority(c.type, c.confidence);
    const reason = derivedReason(c.type, c.label);
    const existing = scores.get(other);
    const rank = { ESSENTIAL: 2, RECOMMENDED: 1, OPTIONAL: 0 } as const;
    if (!existing || rank[priority] > rank[existing.priority]) {
      scores.set(other, { priority, reason });
    }
  }

  const entries: RoadmapEntryDTO[] = [...scores.entries()]
    .map(([mediaId, v]) => {
      const m = mediaById.get(mediaId)!;
      return {
        media: toMediaDTO(m as unknown as RoadmapMediaRow),
        priority: v.priority,
        reason: v.reason,
        order: 0,
        curated: false,
      };
    })
    .sort((a, b) => {
      const rank = { ESSENTIAL: 0, RECOMMENDED: 1, OPTIONAL: 2 } as const;
      if (rank[a.priority] !== rank[b.priority]) return rank[a.priority] - rank[b.priority];
      return (a.media.year ?? 9999) - (b.media.year ?? 9999);
    })
    .map((e, i) => ({ ...e, order: i }));

  entries.push({
    media: toMediaDTO(focus as unknown as RoadmapMediaRow),
    priority: "ESSENTIAL",
    reason: "The destination title — everything above leads here.",
    order: entries.length,
    curated: false,
  });

  void focusSlug;
  return entries;
}
