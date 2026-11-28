"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  CalendarDays,
  Check,
  Copy,
  ExternalLink,
  Link2,
  Loader2,
  RefreshCw,
  Unplug,
  Upload,
} from "lucide-react";
import { apiDelete, apiGet, apiPost } from "@/api/httpClient";
import { ENDPOINTS } from "@/api/endpoints";
import { useWatchlist } from "@/context/WatchlistContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

/**
 * Settings → Integrations:
 *  - TvmazeSyncCard: connect a TVmaze Premium account (Basic-auth username +
 *    API key, stored server-side) and run import/push syncs.
 *  - CalendarFeedCard: personal iCal subscription URL for the watchlist.
 */

interface SyncSummary {
  direction?: string;
  at?: string;
  followsTotal?: number;
  showsImported?: number;
  showsExisting?: number;
  progressAdvanced?: number;
  ratingsImported?: number;
  episodesSeen?: number;
  orphanShowsSkipped?: number;
  localShows?: number;
  followsPushed?: number;
  showsExamined?: number;
  showsMarked?: number;
  episodesMarked?: number;
  partial?: boolean;
  warnings?: string[];
}

interface AccountStatus {
  connected: boolean;
  username: string | null;
  keyHint: string | null;
  connectedAt: string | null;
  lastSyncAt: string | null;
  lastSync: SyncSummary | null;
  provisionedKeyHint: string | null;
}

function relativeTime(iso: string | null): string {
  if (!iso) return "";
  const ts = Date.parse(iso);
  if (!Number.isFinite(ts)) return "";
  const diff = Date.now() - ts;
  const minutes = Math.round(diff / 60_000);
  if (minutes < 1) return "just now";
  if (minutes < 60) return `${minutes} min ago`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `${hours} h ago`;
  const days = Math.round(hours / 24);
  if (days < 30) return `${days} d ago`;
  return new Date(ts).toLocaleDateString();
}

/* ============================ TVMaze account ============================ */

export function TvmazeSyncCard() {
  const { reloadFromServer } = useWatchlist();

  const [status, setStatus] = useState<AccountStatus | null>(null);
  const [loadFailed, setLoadFailed] = useState(false);
  const [username, setUsername] = useState("");
  const [apiKey, setApiKey] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState<"connect" | "import" | "push" | "disconnect" | null>(null);

  const loadStatus = useCallback(async () => {
    try {
      const res = await apiGet<AccountStatus>(ENDPOINTS.tvmazeAccount, { ttlMs: 0 });
      setStatus(res);
      setLoadFailed(false);
    } catch {
      setLoadFailed(true);
    }
  }, []);

  useEffect(() => {
    loadStatus();
  }, [loadStatus]);

  const connect = async () => {
    setError("");
    setBusy("connect");
    try {
      const res = await apiPost<{ connected: boolean; username: string; followsCount: number }>(
        ENDPOINTS.tvmazeAccount,
        { username: username.trim(), apiKey: apiKey.trim() || undefined },
      );
      toast.success(
        `Connected to TVmaze as ${res.username} — ${res.followsCount} followed show${res.followsCount === 1 ? "" : "s"} found.`,
      );
      setApiKey("");
      await loadStatus();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not connect to TVmaze.");
    } finally {
      setBusy(null);
    }
  };

  const runSync = async (direction: "import" | "push") => {
    setError("");
    setBusy(direction);
    try {
      const res = await apiPost<{ ok: boolean; summary: SyncSummary }>(ENDPOINTS.tvmazeSync, {
        direction,
      });
      const s = res.summary;
      if (direction === "import") {
        toast.success(
          `Imported from TVmaze: ${s.showsImported ?? 0} new show${(s.showsImported ?? 0) === 1 ? "" : "s"}, ${s.progressAdvanced ?? 0} progress update${(s.progressAdvanced ?? 0) === 1 ? "" : "s"}, ${s.ratingsImported ?? 0} rating${(s.ratingsImported ?? 0) === 1 ? "" : "s"}.`,
        );
        await reloadFromServer();
      } else {
        toast.success(
          `Pushed to TVmaze: ${s.followsPushed ?? 0} show${(s.followsPushed ?? 0) === 1 ? "" : "s"} followed, ${s.episodesMarked ?? 0} episode${(s.episodesMarked ?? 0) === 1 ? "" : "s"} marked watched.`,
        );
      }
      if (s.warnings?.length) {
        toast.warning(s.warnings[0]);
      }
      await loadStatus();
    } catch (err) {
      setError(err instanceof Error ? err.message : "The sync failed.");
    } finally {
      setBusy(null);
    }
  };

  const disconnect = async () => {
    setBusy("disconnect");
    try {
      await apiDelete(ENDPOINTS.tvmazeAccount);
      toast("TVMaze account disconnected.");
      setUsername("");
      await loadStatus();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not disconnect.");
    } finally {
      setBusy(null);
    }
  };

  const lastSync = status?.lastSync;
  const syncBusy = busy === "import" || busy === "push";

  return (
    <section
      aria-labelledby="tvmaze-account"
      className="mt-6 rounded-2xl border border-border bg-card p-5 md:p-6"
    >
      <h2 id="tvmaze-account" className="flex items-center gap-2 text-lg font-bold text-foreground">
        <Link2 className="size-5 text-primary" aria-hidden />
        TVMaze account
      </h2>
      <p className="mt-1 text-sm text-muted-foreground">
        Premium link — sync followed shows and watched episodes with your TVmaze
        account, in both directions.
      </p>

      {loadFailed && (
        <p className="mt-4 text-sm text-rose-400">
          Could not load the integration status. Refresh the page and try again.
        </p>
      )}

      {!loadFailed && !status && (
        <div className="mt-4 space-y-2" aria-hidden>
          <div className="h-9 w-full animate-pulse rounded-xl bg-muted" />
          <div className="h-9 w-2/3 animate-pulse rounded-xl bg-muted" />
        </div>
      )}

      {/* ---- Connect form ---- */}
      {status && !status.connected && (
        <div className="mt-5">
          {status.provisionedKeyHint ? (
            <p className="mb-4 rounded-xl border border-primary/40 bg-primary/10 px-4 py-3 text-sm text-foreground">
              An API key is on file ({status.provisionedKeyHint}). Just add your
              TVmaze username to connect — or paste a different key below.
            </p>
          ) : null}

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="tvmaze-username">TVMaze username</Label>
              <Input
                id="tvmaze-username"
                autoComplete="off"
                placeholder="Your TVmaze username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="rounded-xl"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="tvmaze-key">
                API key {status.provisionedKeyHint ? "(optional)" : ""}
              </Label>
              <Input
                id="tvmaze-key"
                type="password"
                autoComplete="off"
                placeholder={
                  status.provisionedKeyHint
                    ? `Leave blank to use ${status.provisionedKeyHint}`
                    : "From your TVmaze dashboard"
                }
                value={apiKey}
                onChange={(e) => setApiKey(e.target.value)}
                className="rounded-xl"
              />
            </div>
          </div>

          {error && <p className="mt-3 text-sm text-rose-400">{error}</p>}

          <div className="mt-4 flex flex-wrap items-center gap-3">
            <Button
              onClick={connect}
              disabled={busy !== null || !username.trim()}
              className="rounded-xl"
            >
              {busy === "connect" ? (
                <>
                  <Loader2 className="size-4 animate-spin" aria-hidden />
                  Connecting…
                </>
              ) : (
                "Connect account"
              )}
            </Button>
            <a
              href="https://www.tvmaze.com/dashboard"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 text-sm text-muted-foreground underline-offset-2 hover:text-foreground hover:underline"
            >
              Get your key on the TVmaze dashboard
              <ExternalLink className="size-3.5" aria-hidden />
            </a>
          </div>
        </div>
      )}

      {/* ---- Connected panel ---- */}
      {status?.connected && (
        <div className="mt-5">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
            <span className="inline-flex items-center gap-2 text-sm font-semibold text-foreground">
              <span className="relative flex size-2.5">
                <span className="absolute inline-flex size-full animate-ping rounded-full bg-emerald-400 opacity-60" />
                <span className="relative inline-flex size-2.5 rounded-full bg-emerald-500" />
              </span>
              Connected as {status.username}
            </span>
            <Badge variant="outline" className="font-mono text-xs font-normal">
              key {status.keyHint}
            </Badge>
            {status.connectedAt && (
              <span className="text-xs text-muted-foreground">
                since {relativeTime(status.connectedAt)}
              </span>
            )}
          </div>

          {status.lastSyncAt && lastSync && (
            <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
              <span>Last sync {relativeTime(status.lastSyncAt)} —</span>
              {lastSync.direction === "import" ? (
                <>
                  <Badge variant="secondary" className="text-xs">{lastSync.showsImported ?? 0} imported</Badge>
                  <Badge variant="secondary" className="text-xs">{lastSync.progressAdvanced ?? 0} progress</Badge>
                  <Badge variant="secondary" className="text-xs">{lastSync.ratingsImported ?? 0} ratings</Badge>
                </>
              ) : (
                <>
                  <Badge variant="secondary" className="text-xs">{lastSync.followsPushed ?? 0} followed</Badge>
                  <Badge variant="secondary" className="text-xs">{lastSync.episodesMarked ?? 0} episodes marked</Badge>
                </>
              )}
              {lastSync.partial && (
                <Badge variant="outline" className="border-amber-500/60 text-amber-400">
                  partial — run again
                </Badge>
              )}
            </div>
          )}

          {syncBusy && (
            <p className="mt-3 animate-pulse text-sm text-muted-foreground" role="status">
              Syncing with TVmaze… this can take up to a minute for large libraries.
            </p>
          )}

          {error && <p className="mt-3 text-sm text-rose-400">{error}</p>}

          <div className="mt-5 flex flex-wrap items-center gap-3">
            <Button onClick={() => runSync("import")} disabled={busy !== null} className="rounded-xl">
              {busy === "import" ? (
                <>
                  <Loader2 className="size-4 animate-spin" aria-hidden />
                  Importing…
                </>
              ) : (
                <>
                  <RefreshCw className="size-4" aria-hidden />
                  Import from TVmaze
                </>
              )}
            </Button>

            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button variant="outline" disabled={busy !== null} className="rounded-xl">
                  {busy === "push" ? (
                    <>
                      <Loader2 className="size-4 animate-spin" aria-hidden />
                      Pushing…
                    </>
                  ) : (
                    <>
                      <Upload className="size-4" aria-hidden />
                      Push to TVmaze
                    </>
                  )}
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Write to your TVmaze account?</AlertDialogTitle>
                  <AlertDialogDescription>
                    Push follows every show on your Strymiq watchlist and marks
                    episodes up to your local progress as watched on TVmaze. This
                    changes your TVmaze account (it never deletes anything).
                    Continue?
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                  <AlertDialogAction onClick={() => runSync("push")}>Push now</AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>

            <Button
              variant="ghost"
              onClick={disconnect}
              disabled={busy !== null}
              className="rounded-xl text-rose-400 hover:text-rose-300"
            >
              {busy === "disconnect" ? (
                <Loader2 className="size-4 animate-spin" aria-hidden />
              ) : (
                <>
                  <Unplug className="size-4" aria-hidden />
                  Disconnect
                </>
              )}
            </Button>
          </div>
        </div>
      )}
    </section>
  );
}

/* ============================ Calendar feed ============================ */

export function CalendarFeedCard() {
  const [feedUrl, setFeedUrl] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState(false);
  const copyTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await apiGet<{ token: string; path: string }>(ENDPOINTS.feed, { ttlMs: 0 });
        if (!cancelled) setFeedUrl(`${window.location.origin}${res.path}`);
      } catch {
        /* stays collapsed on failure */
      }
    })();
    return () => {
      cancelled = true;
      if (copyTimer.current) clearTimeout(copyTimer.current);
    };
  }, []);

  const copy = async () => {
    if (!feedUrl) return;
    try {
      await navigator.clipboard.writeText(feedUrl);
      setCopied(true);
      if (copyTimer.current) clearTimeout(copyTimer.current);
      copyTimer.current = setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("Could not copy — select the address and copy it manually.");
    }
  };

  const rotate = async () => {
    setBusy(true);
    try {
      const res = await apiPost<{ token: string; path: string }>(ENDPOINTS.feed);
      setFeedUrl(`${window.location.origin}${res.path}`);
      toast("Feed URL rotated — update your calendar app with the new address.");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not rotate the feed token.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <section
      aria-labelledby="calendar-feed"
      className="mt-6 rounded-2xl border border-border bg-card p-5 md:p-6"
    >
      <h2 id="calendar-feed" className="flex items-center gap-2 text-lg font-bold text-foreground">
        <CalendarDays className="size-5 text-primary" aria-hidden />
        Calendar feed
      </h2>
      <p className="mt-1 text-sm text-muted-foreground">
        Subscribe your calendar app to episodes of the shows you track — airing
        from yesterday to 45 days ahead.
      </p>

      {feedUrl ? (
        <div className="mt-5 space-y-3">
          <div className="flex flex-col gap-2 sm:flex-row">
            <Input
              readOnly
              value={feedUrl}
              aria-label="Your personal iCal feed URL"
              onFocus={(e) => e.currentTarget.select()}
              className="rounded-xl font-mono text-xs"
            />
            <div className="flex gap-2">
              <Button onClick={copy} variant="outline" className="rounded-xl">
                {copied ? (
                  <>
                    <Check className="size-4" aria-hidden />
                    Copied
                  </>
                ) : (
                  <>
                    <Copy className="size-4" aria-hidden />
                    Copy
                  </>
                )}
              </Button>
              <Button
                onClick={rotate}
                variant="ghost"
                disabled={busy}
                className="rounded-xl whitespace-nowrap"
              >
                {busy ? <Loader2 className="size-4 animate-spin" aria-hidden /> : "Rotate URL"}
              </Button>
            </div>
          </div>
          <p className={cn("text-xs text-muted-foreground")}>
            Add it to Google Calendar (“From URL”), Apple Calendar or any iCal
            app. Rotating breaks old subscriptions — useful if an address leaks.
          </p>
        </div>
      ) : (
        <div className="mt-4 h-9 w-full animate-pulse rounded-xl bg-muted" aria-hidden />
      )}
    </section>
  );
}
