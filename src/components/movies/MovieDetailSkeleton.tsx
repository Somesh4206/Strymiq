"use client";

/** Skeleton for the movie details layout (backdrop + poster + text blocks). */
export function MovieDetailSkeleton() {
  return (
    <div className="animate-pulse" aria-hidden>
      <div className="h-48 rounded-2xl bg-muted md:h-64" />
      <div className="-mt-24 flex flex-col gap-6 md:-mt-32 md:flex-row md:gap-8">
        <div className="mx-auto aspect-[2/3] w-40 shrink-0 rounded-2xl bg-muted md:mx-0 md:w-52" />
        <div className="min-w-0 flex-1 space-y-4 md:pt-24">
          <div className="h-9 w-2/3 rounded-lg bg-muted" />
          <div className="h-5 w-1/3 rounded-lg bg-muted" />
          <div className="h-4 w-full rounded-lg bg-muted" />
          <div className="h-4 w-5/6 rounded-lg bg-muted" />
          <div className="h-4 w-3/4 rounded-lg bg-muted" />
          <div className="h-12 w-44 rounded-xl bg-muted" />
        </div>
      </div>
    </div>
  );
}
