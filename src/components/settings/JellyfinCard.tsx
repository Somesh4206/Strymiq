"use client";

import { useCallback, useEffect, useState } from "react";
import {
  AlertTriangle,
  ExternalLink,
  Loader2,
  PlugZap,
  RefreshCw,
  Server,
  Unplug,
} from "lucide-react";
import { toast } from "sonner";
import {
  connectJellyfin,
  disconnectJellyfin,
  getJellyfinStatus,
  type JellyfinStatus,
} from "@/api/jellyfin";
import { ApiError } from "@/api/httpClient";
import { useAuth } from "@/context/AuthContext";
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
import { hashHref } from "@/hooks/useHashRoute";

/**
 * Settings → Streaming library (Jellyfin).
 *
 * Strymiq streams episodes from the operator's own Jellyfin server. This card
 * connects it: a base URL (HTTPS — e.g. a free Cloudflare Tunnel) + an API
 * key from the Jellyfin dashboard. The key is validated live and then stored
 * server-side only; a masked hint is ever shown again.
 */

function relativeTime(iso: string | null | undefined): string {
  if (!iso) return "";
  const ts = Date.parse(iso);
  if (!Number.isFinite(ts)) return "";
  const minutes = Math.round((Date.now() - ts) / 60_000);
  if (minutes < 1) return "just now";
  if (minutes < 60) return `${minutes} min ago`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `${hours} h ago`;
  return new Date(ts).toLocaleDateString();
}

export function JellyfinCard() {
  const { user } = useAuth();
  const [status, setStatus] = useState<JellyfinStatus | null>(null);
  const [loadFailed, setLoadFailed] = useState(false);
  const [baseUrl, setBaseUrl] = useState("");
  const [apiKey, setApiKey] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState<"connect" | "disconnect" | null>(null);

  const loadStatus = useCallback(async () => {
    try {
      const res = await getJellyfinStatus();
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
      const res = await connectJellyfin(baseUrl.trim(), apiKey.trim());
      setStatus(res);
      setApiKey("");
      setBaseUrl("");
      toast.success(
        res.serverName
          ? `Connected to ${res.serverName} — ${res.episodeCount ?? 0} episode${(res.episodeCount ?? 0) === 1 ? "" : "s"} found.`
          : "Jellyfin library connected.",
      );
    } catch (err) {
      const message =
        err instanceof ApiError && err.message !== "Offline"
          ? err.message
          : "Could not connect — is the URL reachable and the key correct?";
      setError(message);
    } finally {
      setBusy(null);
    }
  };

  const disconnect = async () => {
    setBusy("disconnect");
    try {
      const res = await disconnectJellyfin();
      setStatus(res);
      toast("Jellyfin library disconnected.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not disconnect.");
    } finally {
      setBusy(null);
    }
  };

  const configured = status?.configured === true;
  const connected = configured && status?.connected === true;
  const fromEnv = status?.source === "environment";

  return (
    <section
      aria-labelledby="jellyfin-source"
      className="mt-6 rounded-2xl border border-border bg-card p-5 md:p-6"
    >
      <h2 id="jellyfin-source" className="flex items-center gap-2 text-lg font-bold text-foreground">
        <Server className="size-5 text-primary" aria-hidden />
        Streaming library (Jellyfin)
      </h2>
      <p className="mt-1 text-sm text-muted-foreground">
        Play episodes hosted on your own Jellyfin server. Expose it over HTTPS (a free
        Cloudflare Tunnel works), then paste the URL plus an API key from{" "}
        <span className="font-medium text-foreground">Dashboard → API Keys</span>.{" "}
        <a
          href="https://jellyfin.org/docs/general/server/api/"
          target="_blank"
          rel="noreferrer noopener"
          className="inline-flex items-center gap-1 font-medium text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-sm"
        >
          How to get a key
          <ExternalLink className="size-3" aria-hidden />
        </a>
      </p>

      {loadFailed && (
        <p className="mt-4 text-sm text-rose-400">
          Could not load the streaming status. Refresh the page and try again.
        </p>
      )}

      {!loadFailed && !status && (
        <div className="mt-4 space-y-2" aria-hidden>
          <div className="h-9 w-full animate-pulse rounded-xl bg-muted" />
          <div className="h-9 w-2/3 animate-pulse rounded-xl bg-muted" />
        </div>
      )}

      {/* ---- Status of a configured source ---- */}
      {status && configured ? (
        <div className="mt-5 space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            {connected ? (
              <Badge className="gap-1.5 rounded-full border-emerald-500/40 bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
                <PlugZap className="size-3.5" aria-hidden />
                Connected{status.serverName ? ` — ${status.serverName}` : ""}
              </Badge>
            ) : (
              <Badge className="gap-1.5 rounded-full border-rose-500/40 bg-rose-500/15 text-rose-600 dark:text-rose-400">
                <Unplug className="size-3.5" aria-hidden />
                Unreachable
              </Badge>
            )}
            {status.version ? (
              <Badge variant="secondary" className="rounded-full">
                Jellyfin {status.version}
              </Badge>
            ) : null}
            <Badge variant="outline" className="rounded-full">
              {fromEnv ? "From server env" : "Saved on server"}
            </Badge>
          </div>

          {!connected && status.error ? (
            <p className="flex items-start gap-2 rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-600 dark:text-rose-300">
              <AlertTriangle className="mt-0.5 size-4 shrink-0" aria-hidden />
              {status.error}
            </p>
          ) : null}

          <dl className="grid gap-x-6 gap-y-3 text-sm sm:grid-cols-2">
            <div className="flex min-w-0 items-center justify-between gap-3">
              <dt className="shrink-0 text-muted-foreground">Base URL</dt>
              <dd className="truncate font-medium text-foreground" title={status.baseUrl}>
                {status.baseUrl}
              </dd>
            </div>
            <div className="flex items-center justify-between gap-3">
              <dt className="shrink-0 text-muted-foreground">API key</dt>
              <dd className="font-mono text-xs font-medium text-foreground">{status.keyHint}</dd>
            </div>
            <div className="flex items-center justify-between gap-3">
              <dt className="shrink-0 text-muted-foreground">Episodes in library</dt>
              <dd className="font-medium text-foreground">
                {typeof status.episodeCount === "number" ? status.episodeCount : "—"}
              </dd>
            </div>
            <div className="flex items-center justify-between gap-3">
              <dt className="shrink-0 text-muted-foreground">
                {fromEnv ? "Source" : "Connected"}
              </dt>
              <dd className="font-medium text-foreground">
                {fromEnv ? "JELLYFIN_BASE_URL env" : relativeTime(status.savedAt) || "—"}
              </dd>
            </div>
          </dl>

          <div className="flex flex-wrap gap-3">
            <Button
              variant="outline"
              size="sm"
              className="gap-2 rounded-xl"
              onClick={() => void loadStatus()}
              disabled={busy !== null}
            >
              <RefreshCw className="size-4" aria-hidden />
              Check again
            </Button>
            {user && !fromEnv ? (
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button
                    variant="outline"
                    size="sm"
                    className="gap-2 rounded-xl text-rose-500 hover:text-rose-600"
                    disabled={busy !== null}
                  >
                    {busy === "disconnect" ? (
                      <Loader2 className="size-4 animate-spin" aria-hidden />
                    ) : (
                      <Unplug className="size-4" aria-hidden />
                    )}
                    Disconnect
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>Disconnect the Jellyfin library?</AlertDialogTitle>
                    <AlertDialogDescription>
                      Episodes will stop being playable until a server is connected again.
                      Your watchlist and reviews are not affected.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Keep it connected</AlertDialogCancel>
                    <AlertDialogAction onClick={() => void disconnect()}>
                      Disconnect
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            ) : null}
            {fromEnv ? (
              <p className="text-xs text-muted-foreground sm:ml-1 sm:self-center">
                Configured via the server&apos;s JELLYFIN_BASE_URL / JELLYFIN_API_KEY
                environment variables — manage it there.
              </p>
            ) : null}
          </div>
        </div>
      ) : null}

      {/* ---- Connect form ---- */}
      {status && !configured ? (
        <div className="mt-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="jellyfin-url">Server URL</Label>
              <Input
                id="jellyfin-url"
                type="url"
                inputMode="url"
                autoComplete="off"
                spellCheck={false}
                placeholder="https://your-tunnel.trycloudflare.com"
                value={baseUrl}
                onChange={(e) => setBaseUrl(e.target.value)}
                disabled={!user}
                className="rounded-xl"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="jellyfin-key">API key</Label>
              <Input
                id="jellyfin-key"
                type="password"
                autoComplete="off"
                placeholder="From Jellyfin Dashboard → API Keys"
                value={apiKey}
                onChange={(e) => setApiKey(e.target.value)}
                disabled={!user}
                className="rounded-xl"
              />
            </div>
          </div>

          {error ? <p className="mt-3 text-sm text-rose-400">{error}</p> : null}

          {user ? (
            <Button
              onClick={() => void connect()}
              disabled={busy !== null || !baseUrl.trim() || !apiKey.trim()}
              className="mt-4 rounded-xl"
            >
              {busy === "connect" ? (
                <>
                  <Loader2 className="size-4 animate-spin" aria-hidden />
                  Testing connection…
                </>
              ) : (
                <>
                  <PlugZap className="size-4" aria-hidden />
                  Connect library
                </>
              )}
            </Button>
          ) : (
            <div className="mt-4 flex flex-wrap items-center gap-3">
              <p className="text-sm text-muted-foreground">
                Sign in to connect the library for this deployment.
              </p>
              <Button asChild size="sm" variant="outline" className="rounded-xl">
                <a href={hashHref("/auth")}>Sign in</a>
              </Button>
            </div>
          )}
        </div>
      ) : null}
    </section>
  );
}
