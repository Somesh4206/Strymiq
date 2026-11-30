"use client";

/**
 * Client-side graph builder for the Universe Map.
 *
 * Turns the API's media/character/connection lists into React Flow nodes
 * and edges with a deterministic, cluster-aware radial layout:
 *
 *   - the focus title sits at the centre;
 *   - direct (1-degree) neighbours are placed on an inner ring, grouped by
 *     storyline cluster so branches stay visually together;
 *   - 2-degree titles sit on an outer ring near their parent's angle;
 *   - characters float in a side column (or are toggled off entirely),
 *     with appearance edges shown only for the selected character to keep
 *     the canvas readable.
 *
 * Everything is recomputed when the focus, filters or selection change —
 * the layout is pure (same input → same output), so it renders identically
 * on every reload and never jumps.
 */

import type { Edge, Node } from "@xyflow/react";
import {
  connectionMeta,
  type UniverseCharacterDTO,
  type UniverseConnectionDTO,
  type UniverseMediaDTO,
} from "@/lib/universe/types";

export interface UniverseNodeData extends Record<string, unknown> {
  media?: UniverseMediaDTO;
  character?: UniverseCharacterDTO;
  degree: 0 | 1 | 2;
  isFocus: boolean;
  connectionCount: number;
  selected: boolean;
  dimmed: boolean;
  watched: boolean;
}

export interface UniverseEdgeData extends Record<string, unknown> {
  connection: UniverseConnectionDTO;
}

export interface GraphFilters {
  kinds: { movies: boolean; series: boolean };
  characters: boolean;
  connectionTypes: Set<string>;
  confidence: { confirmed: boolean; likely: boolean; unverified: boolean };
}

export interface BuiltGraph {
  nodes: Node<UniverseNodeData>[];
  edges: Edge<UniverseEdgeData>[];
  visibleCount: number;
}

const RING_1 = 430;
const RING_2 = 800;
const NODE_W = 172;

function initials(title: string): string {
  return title
    .replace(/[^a-zA-Z0-9 ]/g, "")
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]!.toUpperCase())
    .join("");
}

export function mediaInitials(media: UniverseMediaDTO): string {
  return initials(media.title);
}

/** Build adjacency: slug → connected slugs (undirected). */
function buildAdjacency(
  connections: UniverseConnectionDTO[],
  allowed: (slug: string) => boolean,
): Map<string, Set<string>> {
  const adj = new Map<string, Set<string>>();
  for (const c of connections) {
    if (!allowed(c.fromSlug) || !allowed(c.toSlug)) continue;
    if (!adj.has(c.fromSlug)) adj.set(c.fromSlug, new Set());
    if (!adj.has(c.toSlug)) adj.set(c.toSlug, new Set());
    adj.get(c.fromSlug)!.add(c.toSlug);
    adj.get(c.toSlug)!.add(c.fromSlug);
  }
  return adj;
}

export function buildUniverseGraph(params: {
  media: UniverseMediaDTO[];
  characters: UniverseCharacterDTO[];
  connections: UniverseConnectionDTO[];
  focusSlug: string;
  filters: GraphFilters;
  selectedSlug: string | null;
  watched: Set<string>;
}): BuiltGraph {
  const { media, characters, connections, focusSlug, filters, selectedSlug, watched } = params;

  // -- Filter media by kind --------------------------------------------------
  const kindAllowed = (m: UniverseMediaDTO) =>
    (m.kind === "MOVIE" && filters.kinds.movies) || (m.kind === "SERIES" && filters.kinds.series);

  const visibleMedia = media.filter(kindAllowed);
  const bySlug = new Map(visibleMedia.map((m) => [m.slug, m]));
  if (!bySlug.has(focusSlug) && visibleMedia.length > 0) {
    // Focus filtered out — promote first visible item so the map still works.
    return buildUniverseGraph({
      ...params,
      focusSlug: visibleMedia[0]!.slug,
    });
  }

  const connectionAllowed = (c: UniverseConnectionDTO) => {
    if (!filters.connectionTypes.has(c.type)) return false;
    if (c.confidence === "CONFIRMED" && !filters.confidence.confirmed) return false;
    if (c.confidence === "LIKELY" && !filters.confidence.likely) return false;
    if (c.confidence === "UNVERIFIED" && !filters.confidence.unverified) return false;
    return true;
  };

  const activeConnections = connections.filter(
    (c) => bySlug.has(c.fromSlug) && bySlug.has(c.toSlug) && connectionAllowed(c),
  );

  // -- Degrees from focus ------------------------------------------------------
  const adjacency = buildAdjacency(activeConnections, (slug) => bySlug.has(slug));
  const degree = new Map<string, 0 | 1 | 2>();
  degree.set(focusSlug, 0);
  const ring1 = [...(adjacency.get(focusSlug) ?? [])].filter((s) => s !== focusSlug);
  for (const s of ring1) degree.set(s, 1);
  for (const s of ring1) {
    for (const n of adjacency.get(s) ?? []) {
      if (!degree.has(n)) degree.set(n, 2);
    }
  }
  for (const m of visibleMedia) if (!degree.has(m.slug)) degree.set(m.slug, 2);

  // -- Radial layout -----------------------------------------------------------
  // Ring-1 nodes grouped by cluster; each cluster gets an arc on the circle.
  const clusters: string[] = [];
  const clusterMembers = new Map<string, UniverseMediaDTO[]>();
  for (const slug of ring1) {
    const m = bySlug.get(slug)!;
    if (!clusterMembers.has(m.cluster)) {
      clusterMembers.set(m.cluster, []);
      clusters.push(m.cluster);
    }
    clusterMembers.get(m.cluster)!.push(m);
  }

  const positions = new Map<string, { x: number; y: number }>();
  positions.set(focusSlug, { x: 0, y: 0 });

  // Spread clusters across the full circle, weighted by member count.
  const totalRing1 = ring1.length || 1;
  let angleCursor = -Math.PI / 2; // start at top
  const ring2Angles = new Map<string, number>();

  for (const cluster of clusters) {
    const members = clusterMembers.get(cluster)!;
    const arc = (members.length / totalRing1) * Math.PI * 2;
    const step = members.length > 1 ? arc / (members.length - 1) : 0;
    members.forEach((m, i) => {
      const angle = angleCursor + step * i;
      positions.set(m.slug, {
        x: Math.cos(angle) * RING_1,
        y: Math.sin(angle) * RING_1,
      });
      ring2Angles.set(m.slug, angle);
    });
    angleCursor += arc;
  }

  // Ring 2: neighbours of ring-1 nodes, placed outward near the parent.
  const placed = new Set(positions.keys());
  const ring2 = visibleMedia.filter((m) => degree.get(m.slug) === 2 && !placed.has(m.slug));
  // Group ring-2 by their strongest ring-1 parent angle.
  const ring2Buckets = new Map<string, UniverseMediaDTO[]>();
  for (const m of ring2) {
    // Parent = the ring-1 neighbour they share the most connections with.
    let bestParent: string | null = null;
    let bestCount = 0;
    for (const n of adjacency.get(m.slug) ?? []) {
      if (degree.get(n) === 1) {
        const count = activeConnections.filter(
          (c) =>
            (c.fromSlug === m.slug && c.toSlug === n) || (c.toSlug === m.slug && c.fromSlug === n),
        ).length;
        if (count > bestCount) {
          bestCount = count;
          bestParent = n;
        }
      }
    }
    const key = bestParent ?? "__orbit";
    if (!ring2Buckets.has(key)) ring2Buckets.set(key, []);
    ring2Buckets.get(key)!.push(m);
  }
  for (const [parentKey, members] of ring2Buckets) {
    const baseAngle = ring2Angles.get(parentKey) ?? Math.random() * Math.PI * 2;
    members.sort((a, b) => (a.year ?? 9999) - (b.year ?? 9999));
    members.forEach((m, i) => {
      const offset = (i - (members.length - 1) / 2) * 0.24;
      const angle = baseAngle + offset;
      positions.set(m.slug, {
        x: Math.cos(angle) * RING_2,
        y: Math.sin(angle) * RING_2,
      });
    });
  }

  // -- Nodes ---------------------------------------------------------------------
  const selectionHalo = (slug: string) => {
    if (selectedSlug === slug) return true;
    return activeConnections.some(
      (c) =>
        (c.fromSlug === selectedSlug && c.toSlug === slug) ||
        (c.toSlug === selectedSlug && c.fromSlug === slug),
    );
  };

  const nodes: Node<UniverseNodeData>[] = [];
  for (const m of visibleMedia) {
    const deg = degree.get(m.slug) ?? 2;
    nodes.push({
      id: m.slug,
      type: "media",
      position: positions.get(m.slug) ?? { x: 0, y: 0 },
      data: {
        media: m,
        degree: deg,
        isFocus: m.slug === focusSlug,
        connectionCount: adjacency.get(m.slug)?.size ?? 0,
        selected: selectedSlug === m.slug,
        dimmed: selectedSlug !== null && !selectionHalo(m.slug),
        watched: watched.has(m.slug),
      },
      zIndex: m.slug === focusSlug ? 10 : selectedSlug === m.slug ? 9 : 1,
    });
  }

  // Character nodes: a tidy column on the right side of the canvas.
  if (filters.characters) {
    const visibleSlugs = new Set(visibleMedia.map((m) => m.slug));
    const relevant = characters.filter((c) =>
      c.appearances.some((a) => visibleSlugs.has(a.mediaSlug)),
    );
    relevant.forEach((c, i) => {
      const col = Math.floor(i / 8);
      const row = i % 8;
      nodes.push({
        id: `char:${c.slug}`,
        type: "character",
        position: { x: 1050 + col * 150, y: -420 + row * 130 },
        data: {
          character: c,
          degree: 1,
          isFocus: false,
          connectionCount: c.appearances.length,
          selected: selectedSlug === `char:${c.slug}`,
          dimmed: false,
          watched: false,
        },
        zIndex: 5,
      });
    });
  }

  // -- Edges -----------------------------------------------------------------------
  const edges: Edge<UniverseEdgeData>[] = activeConnections.map((c) => {
    const meta = connectionMeta(c.type);
    const isHighlight =
      selectedSlug === c.fromSlug || selectedSlug === c.toSlug || selectedSlug === null;
    return {
      id: c.id,
      source: c.fromSlug,
      target: c.toSlug,
      type: "straight",
      data: { connection: c },
      style: {
        stroke: meta.color,
        strokeWidth: isHighlight ? Math.max(1.6, meta.weight * 0.9) : 1,
        opacity:
          selectedSlug === null
            ? c.confidence === "UNVERIFIED"
              ? 0.35
              : 0.8
            : isHighlight
              ? 1
              : 0.12,
        strokeDasharray:
          c.confidence === "UNVERIFIED"
            ? "5 5"
            : c.type === "MULTIVERSE" || c.type === "POST_CREDIT"
              ? "8 4"
              : c.type === "CAMEO" || c.type === "EASTER_EGG"
                ? "2 5"
                : undefined,
      },
      animated: selectedSlug !== null ? isHighlight && (c.type === "MULTIVERSE" || c.type === "POST_CREDIT") : c.type === "POST_CREDIT",
      zIndex: isHighlight ? 4 : 0,
    };
  });

  // Appearance edges: only for the selected character (keeps the canvas clean).
  if (filters.characters && selectedSlug?.startsWith("char:")) {
    const charSlug = selectedSlug.slice(5);
    const character = characters.find((c) => c.slug === charSlug);
    if (character) {
      for (const ap of character.appearances) {
        if (!bySlug.has(ap.mediaSlug)) continue;
        edges.push({
          id: `ap:${character.id}:${ap.mediaSlug}`,
          source: selectedSlug,
          target: ap.mediaSlug,
          type: "straight",
          data: {
            connection: {
              id: `ap-${character.slug}-${ap.mediaSlug}`,
              fromSlug: charSlug,
              toSlug: ap.mediaSlug,
              type: "SHARED_CHARACTER",
              label: ap.role === "MAIN" ? "Main role" : ap.role === "RECURRING" ? "Recurring" : "Cameo",
              explanation: `${character.name} appears in ${bySlug.get(ap.mediaSlug)?.title}.`,
              evidenceUrl: "",
              confidence: "CONFIRMED",
              spoilerLevel: "NONE",
            },
          },
          style: { stroke: "#F59E0B", strokeWidth: 1.8, opacity: 0.9, strokeDasharray: "1 0" },
          zIndex: 8,
        });
      }
    }
  }

  return { nodes, edges, visibleCount: visibleMedia.length };
}

/** Connection lookup helpers for the sidebar. */
export function connectionsFor(
  slug: string,
  connections: UniverseConnectionDTO[],
): UniverseConnectionDTO[] {
  return connections.filter((c) => c.fromSlug === slug || c.toSlug === slug);
}
