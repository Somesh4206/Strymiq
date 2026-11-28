"use client";

import { Check, Heart, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useWatchlist } from "@/context/WatchlistContext";
import { WATCH_STATUSES } from "@/lib/constants";
import type { TvmazeShow, WatchStatus } from "@/lib/types";
import { cn } from "@/lib/utils";

/**
 * Primary watchlist toggle used in the hero and details header.
 * When a show is saved, the button becomes a quick status switcher.
 */
export function WatchlistButton({
  show,
  variant = "hero",
}: {
  show: TvmazeShow;
  variant?: "hero" | "compact";
}) {
  const { isSaved, addShow, updateEntry, removeShow } = useWatchlist();
  const saved = isSaved(show.id);

  if (!saved) {
    return (
      <Button
        type="button"
        size={variant === "hero" ? "lg" : "default"}
        onClick={() => addShow(show, "want")}
        className={cn(
          variant === "hero" && "gap-2 rounded-xl px-6",
          "bg-primary/90 text-primary-foreground hover:bg-primary",
        )}
      >
        <Plus className="size-5" aria-hidden />
        Add to Watchlist
      </Button>
    );
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          size={variant === "hero" ? "lg" : "default"}
          className={cn(
            variant === "hero" && "gap-2 rounded-xl px-6",
            "bg-primary/15 text-primary hover:bg-primary/25 border border-primary/40",
          )}
        >
          <Check className="size-5" aria-hidden />
          In Watchlist
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="w-52">
        <DropdownMenuLabel>Set status</DropdownMenuLabel>
        {WATCH_STATUSES.map((status) => (
          <DropdownMenuItem
            key={status.value}
            onClick={() => updateEntry(show.id, { status: status.value as WatchStatus })}
          >
            <span className={cn("size-2 rounded-full", status.dot)} aria-hidden />
            {status.label}
          </DropdownMenuItem>
        ))}
        <DropdownMenuSeparator />
        <DropdownMenuItem
          variant="destructive"
          onClick={() => removeShow(show.id)}
        >
          <Heart className="size-4" aria-hidden />
          Remove from watchlist
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
