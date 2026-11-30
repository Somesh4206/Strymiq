"use client";

/**
 * Color-coded legend for the graph's connection types + confidence styles.
 * Collapsible on small screens.
 */

import { useState } from "react";
import { ChevronDown, LineChart } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CONNECTION_META, CONNECTION_TYPES, connectionMeta } from "@/lib/universe/types";
import { cn } from "@/lib/utils";

export function ConnectionLegend() {
  const [open, setOpen] = useState(false);

  const used = CONNECTION_TYPES.filter((t) => t !== "PREQUEL" && t !== "FAN_THEORY");
  const [primary, ...rest] = used;

  return (
    <div className="absolute left-3 top-3 z-10 max-w-[calc(100%-1.5rem)]">
      <div className="rounded-xl border border-border bg-card/95 p-2.5 shadow-lg backdrop-blur-sm">
        <div className="flex items-center gap-2">
          <LineChart className="size-3.5 text-primary" aria-hidden />
          <span className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
            Connections
          </span>
          <Button
            variant="ghost"
            size="icon"
            aria-label={open ? "Hide legend" : "Show legend"}
            aria-expanded={open}
            className="size-5 rounded-md"
            onClick={() => setOpen((v) => !v)}
          >
            <ChevronDown className={cn("size-3.5 transition-transform", open && "rotate-180")} aria-hidden />
          </Button>
        </div>

        <div className="mt-2 flex items-center gap-1.5">
          <LegendSwatch type={primary} />
        </div>

        {open ? (
          <div className="mt-2 grid max-h-56 grid-cols-1 gap-1.5 overflow-y-auto pr-1 sm:grid-cols-2">
            {rest.map((t) => (
              <LegendSwatch key={t} type={t} />
            ))}
            <div className="col-span-full mt-1 space-y-1 border-t border-border pt-1.5">
              <p className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
                <svg width="26" height="6" aria-hidden>
                  <line x1="0" y1="3" x2="26" y2="3" stroke="#94A3B8" strokeWidth="1.6" strokeDasharray="5 5" />
                </svg>
                Dashed grey = unverified
              </p>
              <p className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
                <svg width="26" height="6" aria-hidden>
                  <line x1="0" y1="3" x2="26" y2="3" stroke="#D946EF" strokeWidth="1.6" strokeDasharray="8 4" />
                </svg>
                Dashed + moving = multiverse
              </p>
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}

function LegendSwatch({ type }: { type: string }) {
  const meta = connectionMeta(type);
  return (
    <span
      className="flex items-center gap-1.5 whitespace-nowrap"
      title={meta.description}
    >
      <svg width="26" height="6" aria-hidden className="shrink-0">
        <line x1="0" y1="3" x2="26" y2="3" stroke={meta.color} strokeWidth="2.2" />
      </svg>
      <span className="text-[11px] text-muted-foreground">{meta.label}</span>
    </span>
  );
}
