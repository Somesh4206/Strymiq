"use client";

import { memo, useRef } from "react";
import { ChevronLeft, ChevronRight, MoveRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ShowCard } from "@/components/show/ShowCard";
import { hashHref } from "@/hooks/useHashRoute";
import type { TvmazeShow } from "@/lib/types";
import { cn } from "@/lib/utils";

/**
 * Horizontal, scroll-snapping rail with desktop arrow controls.
 * Cards keep a fixed width so the layout never shifts while loading.
 */
export const ShowRail = memo(function ShowRail({
  title,
  shows,
  seeAllHref,
  className,
  reasons,
}: {
  title: string;
  shows: TvmazeShow[];
  seeAllHref?: string;
  className?: string;
  /** Optional per-show reason chips (recommendations). */
  reasons?: Record<number, string>;
}) {
  const scroller = useRef<HTMLDivElement>(null);

  const scrollBy = (dir: 1 | -1) => {
    const el = scroller.current;
    if (!el) return;
    el.scrollBy({ left: dir * Math.max(el.clientWidth * 0.8, 320), behavior: "smooth" });
  };

  if (!shows.length) return null;

  return (
    <section aria-labelledby={`rail-${slug(title)}`} className={cn("mb-10", className)}>
      <div className="mb-4 flex items-center justify-between gap-3">
        <h2
          id={`rail-${slug(title)}`}
          className="text-lg font-bold tracking-tight text-foreground md:text-xl"
        >
          {title}
        </h2>
        <div className="flex items-center gap-2">
          {seeAllHref ? (
            <a
              href={hashHref(seeAllHref)}
              className="flex items-center gap-1 text-sm font-medium text-muted-foreground transition-colors hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-md px-1"
            >
              See all <MoveRight className="size-4" aria-hidden />
            </a>
          ) : null}
          <div className="hidden gap-1 md:flex">
            <Button
              size="icon"
              variant="outline"
              aria-label={`Scroll ${title} left`}
              onClick={() => scrollBy(-1)}
              className="size-8 rounded-lg"
            >
              <ChevronLeft className="size-4" aria-hidden />
            </Button>
            <Button
              size="icon"
              variant="outline"
              aria-label={`Scroll ${title} right`}
              onClick={() => scrollBy(1)}
              className="size-8 rounded-lg"
            >
              <ChevronRight className="size-4" aria-hidden />
            </Button>
          </div>
        </div>
      </div>

      <div
        ref={scroller}
        role="list"
        tabIndex={0}
        aria-label={`${title} shows`}
        className="no-scrollbar flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-smooth rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        {shows.map((show) => (
          <div role="listitem" key={show.id} className="w-[9.5rem] shrink-0 snap-start sm:w-44">
            <ShowCard show={show} reason={reasons?.[show.id]} />
          </div>
        ))}
      </div>
    </section>
  );
});

function slug(text: string): string {
  return text.toLowerCase().replace(/[^a-z0-9]+/g, "-");
}
