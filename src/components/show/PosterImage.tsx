"use client";

import { memo, useState } from "react";
import { Film } from "lucide-react";
import { cn } from "@/lib/utils";
import { posterUrl } from "@/utils/format";

/**
 * Lazy-loaded poster with a fixed aspect ratio (no CLS), fade-in on load,
 * and a branded fallback when TVMaze has no image.
 */
export const PosterImage = memo(function PosterImage({
  src,
  alt,
  className,
  fallbackClassName,
  size = "medium",
  eager = false,
}: {
  src: { medium?: string | null; original?: string | null } | null | undefined;
  alt: string;
  className?: string;
  fallbackClassName?: string;
  size?: "medium" | "original";
  eager?: boolean;
}) {
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);
  const url = posterUrl(src, size);

  if (!url || failed) {
    return (
      <div
        aria-label={`${alt} — no poster available`}
        role="img"
        className={cn(
          "flex items-center justify-center bg-gradient-to-br from-violet-500/15 via-card to-card text-muted-foreground/60",
          className,
        )}
      >
        <Film className="size-10 opacity-70" aria-hidden />
      </div>
    );
  }

  return (
     
    <img
      src={url}
      alt={alt}
      loading={eager ? "eager" : "lazy"}
      decoding="async"
      onLoad={() => setLoaded(true)}
      onError={() => setFailed(true)}
      className={cn("img-fade", loaded && "img-loaded", className)}
    />
  );
});
