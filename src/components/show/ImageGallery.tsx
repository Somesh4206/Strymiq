"use client";

import { useState } from "react";
import { ImageIcon, X } from "lucide-react";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import type { TvmazeGalleryImage } from "@/lib/types";
import { cn } from "@/lib/utils";

const TYPE_LABELS: Record<string, string> = {
  background: "Backdrops",
  banner: "Banners",
  poster: "Posters",
  typography: "Logos",
  icon: "Icons",
};

/** Gallery of TVMaze artwork with type tabs and a lightbox viewer. */
export function ImageGallery({ images }: { images: TvmazeGalleryImage[] | undefined }) {
  const [tab, setTab] = useState<string>("background");
  const [lightbox, setLightbox] = useState<TvmazeGalleryImage | null>(null);

  if (!images?.length) {
    return (
      <p className="rounded-2xl border border-dashed border-border bg-card/40 p-6 text-sm text-muted-foreground">
        No additional artwork is available for this show yet.
      </p>
    );
  }

  const types = [...new Set(images.map((i) => i.type))].filter((t) => TYPE_LABELS[t]);
  const active = types.includes(tab) ? tab : types[0];
  const shown = images.filter((i) => i.type === active);

  return (
    <div>
      <div role="tablist" aria-label="Image types" className="mb-4 flex flex-wrap gap-2">
        {types.map((t) => (
          <button
            key={t}
            role="tab"
            aria-selected={t === active}
            onClick={() => setTab(t)}
            className={cn(
              "rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors",
              t === active
                ? "border-primary/60 bg-primary/20 text-primary"
                : "border-border bg-card text-muted-foreground hover:text-foreground",
            )}
          >
            {TYPE_LABELS[t]}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
        {shown.map((image) => (
          <button
            key={image.id}
            type="button"
            onClick={() => setLightbox(image)}
            className="group overflow-hidden rounded-xl border border-border/70 bg-card focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            aria-label={`Open ${TYPE_LABELS[image.type]} image`}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={image.resolutions.medium.url}
              alt={`${TYPE_LABELS[image.type]} artwork`}
              loading="lazy"
              decoding="async"
              className="aspect-video w-full object-cover transition-transform duration-300 group-hover:scale-105"
            />
          </button>
        ))}
      </div>

      <Dialog open={lightbox !== null} onOpenChange={(o) => !o && setLightbox(null)}>
        <DialogContent className="max-w-4xl border-border p-0 sm:rounded-2xl">
          <DialogTitle className="sr-only">
            {lightbox ? `${TYPE_LABELS[lightbox.type]} artwork` : "Artwork"}
          </DialogTitle>
          {lightbox ? (
            <div className="relative">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={lightbox.resolutions.original.url}
                alt={`${TYPE_LABELS[lightbox.type]} artwork (full size)`}
                className="max-h-[80vh] w-full rounded-t-2xl object-contain bg-black"
              />
              <a
                href={lightbox.resolutions.original.url}
                target="_blank"
                rel="noopener noreferrer nofollow"
                className="absolute right-3 top-3 rounded-lg bg-black/60 p-2 text-white backdrop-blur-sm transition hover:bg-black/80"
                aria-label="Open original image"
              >
                <X className="size-4" aria-hidden />
              </a>
            </div>
          ) : null}
        </DialogContent>
      </Dialog>
    </div>
  );
}

export function GalleryEmpty() {
  return (
    <p className="flex items-center gap-2 text-sm text-muted-foreground">
      <ImageIcon className="size-4" aria-hidden /> No artwork available.
    </p>
  );
}
