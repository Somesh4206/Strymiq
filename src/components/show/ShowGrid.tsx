"use client";

import { memo } from "react";
import { ShowCard } from "@/components/show/ShowCard";
import type { TvmazeShow } from "@/lib/types";
import { cn } from "@/lib/utils";

/** Responsive catalogue grid with a stable, CLS-free layout. */
export const ShowGrid = memo(function ShowGrid({
  shows,
  className,
  eagerCount = 6,
}: {
  shows: TvmazeShow[];
  className?: string;
  eagerCount?: number;
}) {
  return (
    <div
      className={cn(
        "grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6",
        className,
      )}
    >
      {shows.map((show, i) => (
        <ShowCard key={show.id} show={show} eager={i < eagerCount} />
      ))}
    </div>
  );
});
