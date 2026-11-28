"use client";

import { memo } from "react";
import { UserRound } from "lucide-react";
import { PosterImage } from "@/components/show/PosterImage";
import type { TvmazeCastMember } from "@/lib/types";

/** Horizontal cast carousel: actor photo, name, and character. */
export const CastCarousel = memo(function CastCarousel({
  cast,
}: {
  cast: TvmazeCastMember[] | undefined;
}) {
  if (!cast?.length) {
    return (
      <p className="rounded-2xl border border-dashed border-border bg-card/40 p-6 text-sm text-muted-foreground">
        No cast information is available for this show.
      </p>
    );
  }

  return (
    <div
      role="list"
      aria-label="Cast"
      className="no-scrollbar flex snap-x gap-4 overflow-x-auto pb-2"
    >
      {cast.map((member) => (
        <div
          role="listitem"
          key={`${member.person.id}-${member.character?.id ?? member.character?.name}`}
          className="w-32 shrink-0 snap-start text-center sm:w-36"
        >
          <div className="overflow-hidden rounded-2xl border border-border/70 bg-card">
            {member.person.image?.medium || member.character?.image?.medium ? (
              <PosterImage
                src={member.person.image ?? member.character?.image}
                alt={`${member.person.name} as ${member.character?.name ?? "cast member"}`}
                className="aspect-[3/4] w-full object-cover"
              />
            ) : (
              <div className="flex aspect-[3/4] w-full items-center justify-center bg-muted text-muted-foreground/50">
                <UserRound className="size-10" aria-hidden />
              </div>
            )}
          </div>
          <p className="mt-2 truncate text-sm font-semibold text-foreground">{member.person.name}</p>
          {member.character?.name ? (
            <p className="truncate text-xs text-muted-foreground">{member.character.name}</p>
          ) : null}
        </div>
      ))}
    </div>
  );
});
