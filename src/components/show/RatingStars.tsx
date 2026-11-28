"use client";

import { memo, useState } from "react";
import { Star } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * 1–5 star rating control. Interactive mode is a radiogroup with full
 * keyboard support; display mode renders static stars for reviews.
 */
export const RatingStars = memo(function RatingStars({
  value,
  onChange,
  size = "md",
  label,
  className,
}: {
  value: number | null;
  onChange?: (value: number) => void;
  size?: "sm" | "md" | "lg";
  label?: string;
  className?: string;
}) {
  const [hover, setHover] = useState<number | null>(null);
  const interactive = typeof onChange === "function";
  const shown = hover ?? value ?? 0;

  const starClass = size === "sm" ? "size-3.5" : size === "lg" ? "size-6" : "size-5";

  if (!interactive) {
    return (
      <span
        className={cn("inline-flex items-center gap-0.5", className)}
        role="img"
        aria-label={value ? `Rated ${value} out of 5 stars` : "Not rated"}
      >
        {[1, 2, 3, 4, 5].map((n) => (
          <Star
            key={n}
            aria-hidden
            className={cn(
              starClass,
              n <= (value ?? 0)
                ? "fill-amber-400 text-amber-400"
                : "fill-transparent text-muted-foreground/40",
            )}
          />
        ))}
      </span>
    );
  }

  return (
    <div
      role="radiogroup"
      aria-label={label ?? "Your rating"}
      className={cn("inline-flex items-center gap-1", className)}
      onMouseLeave={() => setHover(null)}
    >
      {[1, 2, 3, 4, 5].map((n) => (
        <button
          key={n}
          type="button"
          role="radio"
          aria-checked={value === n}
          aria-label={`${n} star${n > 1 ? "s" : ""}`}
          onMouseEnter={() => setHover(n)}
          onFocus={() => setHover(n)}
          onBlur={() => setHover(null)}
          onClick={() => onChange(n)}
          className={cn(
            "rounded-md p-1 transition-transform hover:scale-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
          )}
        >
          <Star
            aria-hidden
            className={cn(
              starClass,
              "transition-colors",
              n <= shown ? "fill-amber-400 text-amber-400" : "fill-transparent text-muted-foreground",
            )}
          />
        </button>
      ))}
    </div>
  );
});
