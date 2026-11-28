"use client";

import { useState } from "react";
import { Link2, Share2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

/** Web Share API with clipboard fallback for browsers without it. */
export function ShareButton({ title, text }: { title: string; text?: string }) {
  const [busy, setBusy] = useState(false);

  const share = async () => {
    const url = window.location.href;
    setBusy(true);
    try {
      if (typeof navigator.share === "function") {
        await navigator.share({ title, text, url });
      } else {
        await navigator.clipboard.writeText(url);
        toast.success("Link copied to clipboard");
      }
    } catch (err) {
      // Only surface real failures (user-cancelled shares are silent).
      if ((err as Error).name !== "AbortError") {
        try {
          await navigator.clipboard.writeText(url);
          toast.success("Link copied to clipboard");
        } catch {
          toast.error("Couldn't share — copy the URL from the address bar.");
        }
      }
    } finally {
      setBusy(false);
    }
  };

  return (
    <Button
      type="button"
      variant="outline"
      onClick={share}
      disabled={busy}
      className="gap-2 rounded-xl"
      aria-label={`Share ${title}`}
    >
      <Share2 className="size-4" aria-hidden />
      Share
      <Link2 className="hidden size-3 text-muted-foreground sm:block" aria-hidden />
    </Button>
  );
}
