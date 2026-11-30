/**
 * Shared types + connection metadata for the Universe Map feature.
 * Used by both the server (API routes) and the client (graph/tree/roadmap).
 */

export type UniverseMediaKind = "MOVIE" | "SERIES";
export type UniverseMediaStatus = "RELEASED" | "UPCOMING" | "IN_DEVELOPMENT";
export type ConnectionConfidence = "CONFIRMED" | "LIKELY" | "UNVERIFIED";
export type SpoilerLevel = "NONE" | "MILD" | "MAJOR";
export type RoadmapPriority = "ESSENTIAL" | "RECOMMENDED" | "OPTIONAL";
export type AppearanceRole = "MAIN" | "RECURRING" | "CAMEO";

export const CONNECTION_TYPES = [
  "SEQUEL",
  "PREQUEL",
  "SPINOFF",
  "SHARED_CHARACTER",
  "STORY_REFERENCE",
  "POST_CREDIT",
  "CAMEO",
  "MULTIVERSE",
  "TIMELINE",
  "EASTER_EGG",
  "FAN_THEORY",
] as const;
export type ConnectionType = (typeof CONNECTION_TYPES)[number];

/** Presentation metadata per connection type (colors avoid indigo/blue). */
export const CONNECTION_META: Record<
  ConnectionType,
  { label: string; short: string; color: string; description: string; weight: number }
> = {
  SEQUEL: {
    label: "Direct sequel",
    short: "Sequel",
    color: "#7C3AED",
    description: "One story directly continues the other.",
    weight: 3,
  },
  PREQUEL: {
    label: "Prequel",
    short: "Prequel",
    color: "#7C3AED",
    description: "This story happens before and sets up the other.",
    weight: 3,
  },
  SPINOFF: {
    label: "Spin-off",
    short: "Spin-off",
    color: "#10B981",
    description: "A character or concept gets its own show or film.",
    weight: 2,
  },
  SHARED_CHARACTER: {
    label: "Shared character",
    short: "Character",
    color: "#F59E0B",
    description: "A character appears in both titles.",
    weight: 2,
  },
  STORY_REFERENCE: {
    label: "Story reference",
    short: "Reference",
    color: "#F97316",
    description: "One title references the other's story.",
    weight: 1,
  },
  POST_CREDIT: {
    label: "Post-credit setup",
    short: "Post-credit",
    color: "#F43F5E",
    description: "A post-credit scene sets up the other title.",
    weight: 3,
  },
  CAMEO: {
    label: "Cameo",
    short: "Cameo",
    color: "#94A3B8",
    description: "A character briefly appears.",
    weight: 1,
  },
  MULTIVERSE: {
    label: "Multiverse connection",
    short: "Multiverse",
    color: "#D946EF",
    description: "Different universes intersect.",
    weight: 3,
  },
  TIMELINE: {
    label: "Timeline connection",
    short: "Timeline",
    color: "#2DD4BF",
    description: "Events are connected chronologically.",
    weight: 2,
  },
  EASTER_EGG: {
    label: "Easter egg",
    short: "Easter egg",
    color: "#EC4899",
    description: "A hidden visual or dialogue reference.",
    weight: 1,
  },
  FAN_THEORY: {
    label: "Fan theory",
    short: "Theory",
    color: "#64748B",
    description: "Speculative — not officially established.",
    weight: 0,
  },
};

export function connectionMeta(type: string) {
  return CONNECTION_META[type as ConnectionType] ?? CONNECTION_META.STORY_REFERENCE;
}

export const CONFIDENCE_META: Record<
  ConnectionConfidence,
  { label: string; description: string; badgeClass: string }
> = {
  CONFIRMED: {
    label: "Confirmed",
    description: "Officially established connection.",
    badgeClass: "border-emerald-500/40 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
  },
  LIKELY: {
    label: "Likely",
    description: "Strong evidence, not yet officially confirmed.",
    badgeClass: "border-amber-500/40 bg-amber-500/10 text-amber-600 dark:text-amber-400",
  },
  UNVERIFIED: {
    label: "Unverified",
    description: "Editorial or community speculation — verify before trusting.",
    badgeClass: "border-slate-500/40 bg-slate-500/10 text-slate-600 dark:text-slate-400",
  },
};

export const PRIORITY_META: Record<
  RoadmapPriority,
  { label: string; description: string; badgeClass: string; dotClass: string }
> = {
  ESSENTIAL: {
    label: "Essential",
    description: "Strong story or character links — watch before the focus title.",
    badgeClass: "border-rose-500/40 bg-rose-500/10 text-rose-600 dark:text-rose-400",
    dotClass: "bg-rose-500",
  },
  RECOMMENDED: {
    label: "Recommended",
    description: "Useful background that enriches the focus title.",
    badgeClass: "border-amber-500/40 bg-amber-500/10 text-amber-600 dark:text-amber-400",
    dotClass: "bg-amber-500",
  },
  OPTIONAL: {
    label: "Optional",
    description: "Cameos, references and wider-universe context.",
    badgeClass: "border-slate-500/40 bg-slate-500/10 text-slate-600 dark:text-slate-400",
    dotClass: "bg-slate-400",
  },
};

/** Accent palette for media tiles (initials fallback). No indigo/blue. */
export const ACCENT_GRADIENTS: Record<string, string> = {
  violet: "from-violet-600/80 via-violet-900/80 to-slate-950",
  emerald: "from-emerald-600/80 via-emerald-900/80 to-slate-950",
  amber: "from-amber-600/80 via-amber-900/80 to-slate-950",
  rose: "from-rose-600/80 via-rose-900/80 to-slate-950",
  teal: "from-teal-600/80 via-teal-900/80 to-slate-950",
  slate: "from-slate-600/80 via-slate-800/80 to-slate-950",
};

export function accentGradient(key: string): string {
  return ACCENT_GRADIENTS[key] ?? ACCENT_GRADIENTS.violet;
}

export const CLUSTER_LABELS: Record<string, string> = {
  core: "The Focus",
  multiverse: "Multiverse Saga",
  "new-avengers": "New Avengers",
  "fantastic-four": "Fantastic Four",
  "x-men": "X-Men Universe",
  wakanda: "Wakanda",
  "vision-saga": "Vision & Wanda Saga",
  foundations: "Foundations",
};

export function clusterLabel(key: string): string {
  return CLUSTER_LABELS[key] ?? key.replace(/-/g, " ");
}

// ---------------------------------------------------------------------------
// API DTOs
// ---------------------------------------------------------------------------

export interface UniverseSummary {
  id: string;
  slug: string;
  name: string;
  tagline: string;
  description: string;
  accent: string;
  focusSlug: string;
  mediaCount: number;
  seriesCount: number;
  movieCount: number;
  characterCount: number;
  connectionCount: number;
  updatedAt: string;
}

export interface UniverseMediaDTO {
  id: string;
  slug: string;
  title: string;
  kind: UniverseMediaKind;
  year: number | null;
  endYear: number | null;
  overview: string;
  posterUrl: string;
  accent: string;
  cluster: string;
  releaseOrder: number | null;
  tvmazeShowId: number | null;
  status: UniverseMediaStatus;
}

export interface UniverseCharacterDTO {
  id: string;
  slug: string;
  name: string;
  subtitle: string;
  colorKey: string;
  appearances: Array<{ mediaSlug: string; role: AppearanceRole }>;
}

export interface UniverseConnectionDTO {
  id: string;
  fromSlug: string;
  toSlug: string;
  type: ConnectionType;
  label: string;
  explanation: string;
  evidenceUrl: string;
  confidence: ConnectionConfidence;
  spoilerLevel: SpoilerLevel;
}

export interface RoadmapEntryDTO {
  media: UniverseMediaDTO;
  priority: RoadmapPriority;
  reason: string;
  order: number;
  curated: boolean;
}

export interface UniverseGraphDTO {
  universe: {
    id: string;
    slug: string;
    name: string;
    tagline: string;
    description: string;
    accent: string;
  };
  focusSlug: string;
  media: UniverseMediaDTO[];
  characters: UniverseCharacterDTO[];
  connections: UniverseConnectionDTO[];
  roadmap: RoadmapEntryDTO[];
}

export function isUniverseMediaKind(v: string): v is UniverseMediaKind {
  return v === "MOVIE" || v === "SERIES";
}

export function isConfidence(v: string): v is ConnectionConfidence {
  return v === "CONFIRMED" || v === "LIKELY" || v === "UNVERIFIED";
}

export function isSpoilerLevel(v: string): v is SpoilerLevel {
  return v === "NONE" || v === "MILD" || v === "MAJOR";
}

export function isPriority(v: string): v is RoadmapPriority {
  return v === "ESSENTIAL" || v === "RECOMMENDED" || v === "OPTIONAL";
}

export function isConnectionType(v: string): v is ConnectionType {
  return (CONNECTION_TYPES as readonly string[]).includes(v);
}

export function isAppearanceRole(v: string): v is AppearanceRole {
  return v === "MAIN" || v === "RECURRING" || v === "CAMEO";
}

export function isMediaStatus(v: string): v is UniverseMediaStatus {
  return v === "RELEASED" || v === "UPCOMING" || v === "IN_DEVELOPMENT";
}
