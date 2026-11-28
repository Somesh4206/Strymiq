"use client";

import { hashHref } from "@/hooks/useHashRoute";
import { cn } from "@/lib/utils";

/** Genre chip; links into Browse with the genre pre-applied. */
export function GenreChip({
  genre,
  className,
  onClick,
  active,
}: {
  genre: string;
  className?: string;
  onClick?: () => void;
  active?: boolean;
}) {
  const cls = cn(
    "inline-flex items-center rounded-full border px-3 py-1 text-xs font-medium transition-colors",
    active
      ? "border-primary/60 bg-primary/20 text-primary"
      : "border-border bg-card text-muted-foreground hover:border-primary/40 hover:text-foreground",
    className,
  );

  if (onClick) {
    return (
      <button type="button" onClick={onClick} className={cls} aria-pressed={active}>
        {genre}
      </button>
    );
  }

  return (
    <a href={hashHref(`/browse?genres=${encodeURIComponent(genre)}`)} className={cls}>
      {genre}
    </a>
  );
}

/** A row of chips for the shows' genres (clamped to 4). */
export function GenreChipRow({ genres, limit = 4 }: { genres: string[]; limit?: number }) {
  if (!genres?.length) return null;
  return (
    <div className="flex flex-wrap items-center gap-2" aria-label="Genres">
      {genres.slice(0, limit).map((g) => (
        <GenreChip key={g} genre={g} />
      ))}
    </div>
  );
}
