"use client";

import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

/** Poster-card shaped skeleton (fixed 2/3 aspect — zero layout shift). */
export function ShowCardSkeleton() {
  return (
    <div className="w-full" aria-hidden>
      <Skeleton className="aspect-[2/3] w-full rounded-2xl" />
      <Skeleton className="mt-2.5 h-4 w-4/5 rounded-md" />
      <Skeleton className="mt-1.5 h-3 w-1/2 rounded-md" />
    </div>
  );
}

export function ShowGridSkeleton({ count = 12 }: { count?: number }) {
  return (
    <div
      role="status"
      aria-label="Loading shows"
      className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6"
    >
      {Array.from({ length: count }, (_, i) => (
        <ShowCardSkeleton key={i} />
      ))}
    </div>
  );
}

export function RailSkeleton() {
  return (
    <section aria-hidden className="mb-10">
      <Skeleton className="mb-4 h-6 w-52 rounded-lg" />
      <div className="flex gap-4 overflow-hidden">
        {Array.from({ length: 7 }, (_, i) => (
          <div key={i} className="w-[9.5rem] shrink-0 sm:w-44">
            <ShowCardSkeleton />
          </div>
        ))}
      </div>
    </section>
  );
}

export function HeroSkeleton() {
  return (
    <div role="status" aria-label="Loading featured show" className="relative">
      <Skeleton className="h-[26rem] w-full rounded-none md:h-[32rem]" />
      <div className="absolute inset-x-0 bottom-0 mx-auto max-w-7xl space-y-3 p-6 md:p-10">
        <Skeleton className="h-4 w-40 rounded-md" />
        <Skeleton className="h-10 w-80 max-w-full rounded-lg" />
        <Skeleton className="h-4 w-full max-w-xl rounded-md" />
        <Skeleton className="h-4 w-2/3 max-w-lg rounded-md" />
        <div className="flex gap-3 pt-2">
          <Skeleton className="h-11 w-40 rounded-xl" />
          <Skeleton className="h-11 w-36 rounded-xl" />
        </div>
      </div>
    </div>
  );
}

export function DetailsSkeleton() {
  return (
    <div role="status" aria-label="Loading show details" className="mx-auto max-w-7xl px-4 py-8 md:px-6">
      <Skeleton className="h-72 w-full rounded-2xl md:h-96" />
      <div className="mt-6 flex flex-col gap-6 md:flex-row">
        <Skeleton className="aspect-[2/3] w-40 shrink-0 rounded-2xl md:w-56" />
        <div className="flex-1 space-y-4">
          <Skeleton className="h-9 w-2/3 max-w-md rounded-lg" />
          <Skeleton className="h-4 w-52 rounded-md" />
          <Skeleton className="h-4 w-full max-w-2xl rounded-md" />
          <Skeleton className="h-4 w-5/6 max-w-xl rounded-md" />
          <div className="flex gap-3 pt-2">
            <Skeleton className="h-11 w-44 rounded-xl" />
            <Skeleton className="h-11 w-36 rounded-xl" />
          </div>
        </div>
      </div>
    </div>
  );
}

export function ListSkeleton({ rows = 4, className }: { rows?: number; className?: string }) {
  return (
    <div role="status" aria-label="Loading list" className={cn("space-y-3", className)}>
      {Array.from({ length: rows }, (_, i) => (
        <Skeleton key={i} className="h-20 w-full rounded-xl" />
      ))}
    </div>
  );
}
