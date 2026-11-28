import { statusToBucket } from "@/lib/constants";
import type { TvmazeShow } from "@/lib/types";

/** Formatting helpers for TVMaze's raw-ish data. */

export function formatRating(average: number | null | undefined): string {
  return typeof average === "number" && average > 0 ? average.toFixed(1) : "—";
}

/** "2011-04-17" → "Apr 17, 2011" (safe on invalid/missing dates). */
export function formatDate(iso: string | null | undefined): string {
  if (!iso) return "Unknown";
  const d = new Date(`${iso}T00:00:00Z`);
  if (Number.isNaN(d.getTime())) return "Unknown";
  return d.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  });
}

export function yearOf(iso: string | null | undefined): number | null {
  if (!iso) return null;
  const y = parseInt(iso.slice(0, 4), 10);
  return Number.isFinite(y) ? y : null;
}

/** "2011 – 2019" / "2011 – Present" / "Unknown". */
export function runYears(show: Pick<TvmazeShow, "premiered" | "ended" | "status">): string {
  const start = yearOf(show.premiered);
  if (!start) return "Unknown";
  const bucket = statusToBucket(show.status);
  if (bucket === "ended") {
    const end = yearOf(show.ended);
    return end ? `${start} – ${end}` : `${start} –`;
  }
  return `${start} – Present`;
}

export function formatRuntime(minutes: number | null | undefined): string {
  if (!minutes || minutes <= 0) return "—";
  if (minutes < 60) return `${minutes}m`;
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return m ? `${h}h ${m}m` : `${h}h`;
}

/** Player-style clock time: 596 → "9:56", 3725 → "1:02:05". */
export function formatSeconds(totalSeconds: number): string {
  const s = Math.max(0, Math.floor(totalSeconds || 0));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  const mm = h > 0 ? String(m).padStart(2, "0") : String(m);
  const ss = String(sec).padStart(2, "0");
  return h > 0 ? `${h}:${mm}:${ss}` : `${mm}:${ss}`;
}

export function initials(name: string): string {
  return (
    name
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((w) => w[0]!.toUpperCase())
      .join("") || "?"
  );
}

/** Compact relative time for reviews/notifications ("3h ago"). */
export function timeAgo(iso: string | number | Date): string {
  const t = new Date(iso).getTime();
  if (Number.isNaN(t)) return "";
  const diff = Date.now() - t;
  const sec = Math.round(diff / 1000);
  if (sec < 45) return "just now";
  const min = Math.round(sec / 60);
  if (min < 60) return `${min}m ago`;
  const hr = Math.round(min / 60);
  if (hr < 24) return `${hr}h ago`;
  const day = Math.round(hr / 24);
  if (day < 7) return `${day}d ago`;
  const wk = Math.round(day / 7);
  if (wk < 5) return `${wk}w ago`;
  return formatDate(new Date(t).toISOString().slice(0, 10));
}

/** Days until an ISO date (negative = past). */
export function daysUntil(iso: string | null | undefined): number | null {
  if (!iso) return null;
  const d = new Date(`${iso}T00:00:00Z`).getTime();
  if (Number.isNaN(d)) return null;
  const today = new Date();
  const start = Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate());
  return Math.round((d - start) / 86400000);
}

export function episodeLabel(season: number, episode: number | null): string {
  return `S${season} · E${episode ?? "?"}`;
}

export function formatCount(n: number, singular: string, plural = `${singular}s`): string {
  return `${n.toLocaleString()} ${n === 1 ? singular : plural}`;
}

/** Maps a language name to a display flag-free label (identity for now). */
export function languageLabel(language: string | null | undefined): string {
  return language || "Unknown";
}

/** TVMaze poster/original URL with fallback constants. */
export function posterUrl(
  image: { medium?: string | null; original?: string | null } | null | undefined,
  size: "medium" | "original" = "medium",
): string | null {
  return image?.[size] ?? image?.medium ?? image?.original ?? null;
}
