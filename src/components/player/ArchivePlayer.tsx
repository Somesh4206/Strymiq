"use client";

import { useMemo, useState } from "react";
import { AlertTriangle, ExternalLink, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { hashHref } from "@/hooks/useHashRoute";

/**
 * Official Internet Archive embed player.
 *
 * - The embed URL is ALWAYS resolved server-side (from Strymiq's database
 *   identifier, hosts allowlisted) and passed in — never constructed from
 *   user input.
 * - Sandboxed per the official player's requirements (scripts + same-origin
 *   for the archive.org origin it embeds) and locked to archive.org hosts.
 * - Responsive 16:9 with a loading state and a "source unavailable"
 *   fallback + always-visible canonical link back to the archive item.
 *
 * Note: playback happens inside Internet Archive's own player, so
 * position tracking / resume is not available for these items.
 */
export function ArchivePlayer({
  embedUrl,
  sourceUrl,
  title,
  mediaId,
}: {
  embedUrl: string;
  sourceUrl: string | null;
  title: string;
  mediaId: string;
}) {
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);

  const allowed = useMemo(() => {
    try {
      const url = new URL(embedUrl);
      const host = url.hostname.toLowerCase();
      return url.protocol === "https:" && (host === "archive.org" || host === "www.archive.org");
    } catch {
      return false;
    }
  }, [embedUrl]);

  if (!allowed) {
    return (
      <div
        role="alert"
        className="flex aspect-video w-full flex-col items-center justify-center gap-3 rounded-2xl border border-border bg-black p-6 text-center"
      >
        <AlertTriangle className="size-8 text-amber-400" aria-hidden />
        <p className="text-sm text-white/90">
          This archive item&apos;s embed link is invalid and has been blocked.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div className="relative aspect-video w-full overflow-hidden rounded-2xl bg-black">
        {loading && !failed ? (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3">
            <Loader2 className="size-8 animate-spin text-white/80" aria-hidden />
            <p className="text-sm text-white/80" role="status">
              Loading the Internet Archive player…
            </p>
          </div>
        ) : null}

        {failed ? (
          <div
            role="alert"
            className="absolute inset-0 flex flex-col items-center justify-center gap-4 p-6 text-center"
          >
            <AlertTriangle className="size-8 text-amber-400" aria-hidden />
            <p className="max-w-sm text-sm leading-relaxed text-white/90">
              The Internet Archive player couldn&apos;t be loaded. The item may have been moved or
              removed.
            </p>
            <div className="flex flex-wrap justify-center gap-3">
              {sourceUrl ? (
                <Button asChild size="sm" className="gap-2 rounded-xl">
                  <a href={sourceUrl} target="_blank" rel="noopener noreferrer">
                    <ExternalLink className="size-4" aria-hidden />
                    Open at Internet Archive
                  </a>
                </Button>
              ) : null}
              <Button asChild size="sm" variant="outline" className="rounded-xl">
                <a href={hashHref(`/movie/${mediaId}`)}>Back to details</a>
              </Button>
            </div>
          </div>
        ) : (
          <iframe
            src={embedUrl}
            title={`Internet Archive player — ${title}`}
            loading="lazy"
            allow="autoplay; fullscreen; encrypted-media; picture-in-picture"
            sandbox="allow-scripts allow-same-origin allow-presentation allow-popups allow-forms"
            allowFullScreen
            onLoad={() => setLoading(false)}
            onError={() => {
              setLoading(false);
              setFailed(true);
            }}
            className="absolute inset-0 size-full border-0 bg-black"
          />
        )}
      </div>

      <p className="text-xs leading-relaxed text-muted-foreground">
        Playback runs inside Internet Archive&apos;s official player, streamed from archive.org —
        Strymiq stores only the item reference and its rights record. Progress tracking and resume
        are not available for embedded archive items.
        {sourceUrl ? (
          <>
            {" "}
            <a
              href={sourceUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-sm"
            >
              View the source item
            </a>
          </>
        ) : null}
      </p>
    </div>
  );
}
