"use client";

import { useState } from "react";
import { ExternalLink, Scale, ShieldCheck } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { hashHref } from "@/hooks/useHashRoute";
import { TVMAZE_API_HOME } from "@/lib/constants";

/** Sticky footer: TVMaze attribution, legal dialogs, and project links. */
export function Footer() {
  const [legal, setLegal] = useState<"privacy" | "terms" | null>(null);

  return (
    <footer
      className="mt-auto w-full border-t border-border bg-card/40"
      style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
    >
      <div className="mx-auto flex max-w-7xl flex-col gap-8 px-4 py-10 md:flex-row md:px-6">
        <div className="max-w-sm">
          <img src="/logo-wordmark.svg" alt="Strymiq" className="h-6 w-auto" />
          <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
            Discover, track, and rate TV shows — legally. Strymiq is a metadata and
            discovery platform. It never hosts, embeds, or links to unauthorized
            episodes; trailers play via official players only.
          </p>
        </div>

        <nav aria-label="Footer" className="grid flex-1 grid-cols-2 gap-8 sm:grid-cols-3 md:justify-items-end">
          <div>
            <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">Discover</h3>
            <ul className="space-y-2 text-sm">
              <li><FooterLink href="/">Home</FooterLink></li>
              <li><FooterLink href="/browse">Browse catalogue</FooterLink></li>
              <li><FooterLink href="/search">Search</FooterLink></li>
              <li><FooterLink href="/watchlist">Watchlist</FooterLink></li>
            </ul>
          </div>
          <div>
            <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">Community</h3>
            <ul className="space-y-2 text-sm">
              <li><FooterLink href="/lists">Curated lists</FooterLink></li>
              <li><FooterLink href="/activity">Activity feed</FooterLink></li>
              <li>
                <button
                  type="button"
                  className="text-muted-foreground transition-colors hover:text-primary"
                  onClick={() => setLegal("privacy")}
                >
                  Privacy policy
                </button>
              </li>
              <li>
                <button
                  type="button"
                  className="text-muted-foreground transition-colors hover:text-primary"
                  onClick={() => setLegal("terms")}
                >
                  Terms of use
                </button>
              </li>
            </ul>
          </div>
          <div>
            <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">Data</h3>
            <ul className="space-y-2 text-sm">
              <li>
                <a
                  href={TVMAZE_API_HOME}
                  target="_blank"
                  rel="noopener noreferrer nofollow"
                  className="inline-flex items-center gap-1 text-muted-foreground transition-colors hover:text-primary"
                >
                  TVMaze API <ExternalLink className="size-3" aria-hidden />
                </a>
              </li>
              <li>
                <a
                  href="https://www.tvmaze.com"
                  target="_blank"
                  rel="noopener noreferrer nofollow"
                  className="inline-flex items-center gap-1 text-muted-foreground transition-colors hover:text-primary"
                >
                  tvmaze.com <ExternalLink className="size-3" aria-hidden />
                </a>
              </li>
            </ul>
          </div>
        </nav>
      </div>

      <div className="border-t border-border/60">
        <div className="mx-auto flex max-w-7xl flex-col gap-2 px-4 py-4 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between md:px-6">
          <p>
            © {new Date().getFullYear()} Strymiq · TV metadata and images kindly provided by{" "}
            <a
              href={TVMAZE_API_HOME}
              target="_blank"
              rel="noopener noreferrer nofollow"
              className="font-medium text-primary hover:underline"
            >
              TVMaze
            </a>
            .
          </p>
          <p className="flex items-center gap-1.5">
            <ShieldCheck className="size-3.5 text-emerald-400" aria-hidden />
            100% legal discovery — no streams, no torrents, no downloads.
          </p>
        </div>
      </div>

      {/* Legal dialogs */}
      <Dialog open={legal === "privacy"} onOpenChange={(o) => !o && setLegal(null)}>
        <DialogContent className="max-h-[80vh] overflow-y-auto sm:max-w-xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <ShieldCheck className="size-5 text-primary" aria-hidden /> Privacy Policy
            </DialogTitle>
            <DialogDescription className="text-left">
              Strymiq is a demo-grade project; this summary explains actual data flows.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-3 text-sm leading-relaxed text-muted-foreground">
            <p>
              <strong className="text-foreground">Watchlist &amp; preferences.</strong> Guest data
              (watchlist, ratings, progress, recent searches) is stored only in your browser&apos;s
              localStorage. Nothing leaves your device until you create an account.
            </p>
            <p>
              <strong className="text-foreground">Accounts.</strong> If you sign up, your email,
              username, and an irreversibly hashed password (scrypt) are stored on the server, plus
              the watchlist you choose to sync. Passwords are never stored in plain text and sessions
              use httpOnly cookies.
            </p>
            <p>
              <strong className="text-foreground">Third parties.</strong> Show metadata comes from the
              free TVMaze API through our server; movie playback uses Strymiq&apos;s own player with
              Creative-Commons licensed films, and show trailers play through YouTube&apos;s official
              embed inside the app. No analytics or advertising trackers are bundled.
            </p>
            <p>
              <strong className="text-foreground">Your controls.</strong> Sign out and clear site
              data at any time, or export/import your watchlist as JSON from the Watchlist page.
            </p>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={legal === "terms"} onOpenChange={(o) => !o && setLegal(null)}>
        <DialogContent className="max-h-[80vh] overflow-y-auto sm:max-w-xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Scale className="size-5 text-primary" aria-hidden /> Terms of Use
            </DialogTitle>
            <DialogDescription className="text-left">
              The short, honest version for this project.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-3 text-sm leading-relaxed text-muted-foreground">
            <p>
              <strong className="text-foreground">Legal playback only.</strong> Movies in the catalogue
              stream through Strymiq&apos;s own player under Creative-Commons licenses — never
              unauthorized copies. Strymiq never hosts or embeds full TV episodes; show-trailer playback
              uses official embeds, and &quot;Where to Watch&quot; links only to official sites and
              legal directories.
            </p>
            <p>
              <strong className="text-foreground">Data attribution.</strong> All show metadata,
              images, schedules, and episode information is provided by{" "}
              <a
                href={TVMAZE_API_HOME}
                target="_blank"
                rel="noopener noreferrer nofollow"
                className="text-primary hover:underline"
              >
                TVMaze&apos;s API
              </a>{" "}
              and remains the property of TVMaze and respective rights holders.
            </p>
            <p>
              <strong className="text-foreground">Community content.</strong> Reviews, comments, and
              lists are user-generated, may be reported, and are automatically hidden after repeated
              reports. Be kind; spoiler-tag your reviews.
            </p>
            <p>
              <strong className="text-foreground">No warranty.</strong> Provided as-is for
              educational demonstration of legal TV discovery patterns.
            </p>
          </div>
        </DialogContent>
      </Dialog>
    </footer>
  );
}

function FooterLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <a
      href={hashHref(href)}
      className="text-muted-foreground transition-colors hover:text-primary"
    >
      {children}
    </a>
  );
}
