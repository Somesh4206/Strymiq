"use client";

import { useMemo, useRef, useState } from "react";
import { Bookmark, Download, Minus, Plus, Trash2, Upload } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { PosterImage } from "@/components/show/PosterImage";
import { RatingStars } from "@/components/show/RatingStars";
import { EmptyState } from "@/components/feedback/StateViews";
import { hashHref } from "@/hooks/useHashRoute";
import { useDocumentTitle } from "@/hooks/useDocumentTitle";
import { useAuth } from "@/context/AuthContext";
import { useWatchlist } from "@/context/WatchlistContext";
import { WATCH_STATUS_MAP, WATCH_STATUSES, SORT_OPTIONS } from "@/lib/constants";
import type { WatchStatus, WatchlistEntry } from "@/lib/types";
import { formatRating } from "@/utils/format";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

/** Watchlist page: statuses, personal ratings, progress, filters, export/import. */
export function WatchlistView() {
  useDocumentTitle("Watchlist");
  const { entries, hydrated, removeShow, updateEntry, importEntries, exportJson, syncState } = useWatchlist();
  const { user } = useAuth();
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [sort, setSort] = useState<string>("recent");
  const fileRef = useRef<HTMLInputElement>(null);

  const visible = useMemo(() => {
    let list = statusFilter === "all" ? entries : entries.filter((e) => e.status === statusFilter);
    switch (sort) {
      case "title":
        list = [...list].sort((a, b) => a.show.name.localeCompare(b.show.name));
        break;
      case "rating":
        list = [...list].sort((a, b) => (b.rating ?? 0) - (a.rating ?? 0));
        break;
      case "progress":
        list = [...list].sort((a, b) => b.currentEpisode - a.currentEpisode);
        break;
      default:
        list = [...list].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
    }
    return list;
  }, [entries, statusFilter, sort]);

  const counts = useMemo(() => {
    const map = new Map<string, number>();
    for (const e of entries) map.set(e.status, (map.get(e.status) ?? 0) + 1);
    return map;
  }, [entries]);

  const download = () => {
    const blob = new Blob([exportJson()], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `strymiq-watchlist-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success("Watchlist exported as JSON");
  };

  const upload = async (file: File) => {
    try {
      const text = await file.text();
      const parsed = JSON.parse(text) as { entries?: unknown };
      const source = Array.isArray(parsed) ? parsed : (parsed.entries ?? null);
      if (!source) {
        toast.error("This file doesn't look like a Strymiq export.");
        return;
      }
      const result = importEntries(source);
      toast.success(`Imported: ${result.added} added, ${result.updated} updated, ${result.skipped} kept`);
    } catch {
      toast.error("Couldn't read that file — is it valid JSON?");
    }
  };

  if (!hydrated) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-10 md:px-6">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3" aria-busy="true">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-40 animate-pulse rounded-2xl border border-border bg-card/60" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 pb-16 pt-8 md:px-6">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="flex items-center gap-2.5 text-2xl font-black tracking-tight text-foreground md:text-3xl">
            <Bookmark className="size-7 text-primary" aria-hidden />
            My Watchlist
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {entries.length} show{entries.length === 1 ? "" : "s"} tracked
            {user ? (
              syncState === "syncing" ? " · syncing to your account…" : " · synced to your account"
            ) : (
              <>
                {" · guest mode — "}
                <a href={hashHref("/auth")} className="text-primary hover:underline">
                  sign in to sync across devices
                </a>
              </>
            )}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <input
            ref={fileRef}
            type="file"
            accept="application/json,.json"
            className="hidden"
            aria-label="Import watchlist JSON"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) upload(file);
              e.target.value = "";
            }}
          />
          <Button variant="outline" size="sm" onClick={download} className="gap-2 rounded-xl">
            <Download className="size-4" aria-hidden /> Export JSON
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => fileRef.current?.click()}
            className="gap-2 rounded-xl"
          >
            <Upload className="size-4" aria-hidden /> Import
          </Button>
        </div>
      </div>

      {/* Status filter tabs */}
      <div className="mb-6 flex flex-wrap items-center gap-2" role="group" aria-label="Filter by status">
        <StatusTab label="All" count={entries.length} active={statusFilter === "all"} onClick={() => setStatusFilter("all")} />
        {WATCH_STATUSES.map((s) => (
          <StatusTab
            key={s.value}
            label={s.label}
            count={counts.get(s.value) ?? 0}
            active={statusFilter === s.value}
            onClick={() => setStatusFilter(s.value)}
          />
        ))}
        <div className="ml-auto w-48">
          <Select value={sort} onValueChange={setSort}>
            <SelectTrigger aria-label="Sort watchlist" className="rounded-xl">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="recent">Recently updated</SelectItem>
              {SORT_OPTIONS.filter((o) => ["title", "rating"].includes(o.value)).map((o) => (
                <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>
              ))}
              <SelectItem value="progress">Progress</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {visible.length === 0 ? (
        <EmptyState
          title={entries.length ? "Nothing with this status" : "Your watchlist is empty"}
          description={
            entries.length
              ? "Try a different status tab, or update statuses from a show's page."
              : "Browse the catalogue and tap + on any poster to start tracking shows, progress, and personal ratings."
          }
          icon={<Bookmark className="size-6" aria-hidden />}
          action={
            <Button asChild className="rounded-xl">
              <a href={hashHref("/browse")}>Browse shows</a>
            </Button>
          }
        />
      ) : (
        <ul className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {visible.map((entry) => (
            <li key={entry.showId}>
              <WatchlistCard
                entry={entry}
                onChange={(patch) => updateEntry(entry.showId, patch)}
                onRemove={() => removeShow(entry.showId)}
              />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function StatusTab({
  label,
  count,
  active,
  onClick,
}: {
  label: string;
  count: number;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors",
        active
          ? "border-primary/60 bg-primary/20 text-primary"
          : "border-border bg-card text-muted-foreground hover:border-primary/40 hover:text-foreground",
      )}
    >
      {label}
      <span className={cn("rounded-full px-1.5 py-0.5 text-[10px] font-bold", active ? "bg-primary/30" : "bg-muted")}>
        {count}
      </span>
    </button>
  );
}

/* ---------------- Card ---------------- */

function WatchlistCard({
  entry,
  onChange,
  onRemove,
}: {
  entry: WatchlistEntry;
  onChange: (patch: Partial<WatchlistEntry>) => void;
  onRemove: () => void;
}) {
  const status = WATCH_STATUS_MAP[entry.status];
  const total = entry.totalEpisodes || 0;
  const watched = entry.currentEpisode;
  const pct = total > 0 ? Math.min(100, Math.round((watched / total) * 100)) : null;

  return (
    <article className="group flex gap-4 rounded-2xl border border-border bg-card p-3.5 transition-colors hover:border-primary/40">
      <a
        href={hashHref(`/show/${entry.showId}`)}
        className="block shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-xl"
        aria-label={`Open ${entry.show.name}`}
      >
        <div className="w-20 overflow-hidden rounded-xl sm:w-24">
          <PosterImage
            src={entry.show.image}
            alt={`${entry.show.name} poster`}
            className="aspect-[2/3] w-full object-cover"
          />
        </div>
      </a>

      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <a
              href={hashHref(`/show/${entry.showId}`)}
              className="block truncate text-sm font-bold text-foreground transition-colors hover:text-primary sm:text-base"
            >
              {entry.show.name}
            </a>
            <p className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-muted-foreground">
              {entry.show.premiered ? <span>{entry.show.premiered.slice(0, 4)}</span> : null}
              {entry.show.rating ? <span>★ {formatRating(entry.show.rating)}</span> : null}
              <Badge variant="outline" className={cn("gap-1 border px-1.5 text-[10px]", status?.color)}>
                <span className={cn("size-1.5 rounded-full", status?.dot)} aria-hidden />
                {status?.label ?? entry.status}
              </Badge>
            </p>
          </div>
          <Button
            size="icon"
            variant="ghost"
            aria-label={`Remove ${entry.show.name} from watchlist`}
            onClick={onRemove}
            className="size-8 shrink-0 rounded-lg text-muted-foreground opacity-0 transition-opacity hover:text-destructive focus-visible:opacity-100 group-hover:opacity-100"
          >
            <Trash2 className="size-4" aria-hidden />
          </Button>
        </div>

        <div className="mt-2.5">
          <RatingStars
            value={entry.rating}
            onChange={(value) => onChange({ rating: value })}
            size="sm"
            label={`Your rating for ${entry.show.name}`}
          />
        </div>

        {/* Progress */}
        <div className="mt-auto pt-3">
          <div className="flex items-center justify-between gap-2 text-xs text-muted-foreground">
            <span className="font-medium text-foreground">
              {entry.currentSeason === 0 ? "Specials" : `Season ${entry.currentSeason}`} · Episode{" "}
              {entry.currentEpisode}
              {total ? ` of ${total}` : ""}
            </span>
            <span className="flex items-center gap-1">
              <Button
                size="icon"
                variant="outline"
                aria-label="Decrement episode"
                onClick={() => onChange({ currentEpisode: Math.max(0, entry.currentEpisode - 1) })}
                className="size-6 rounded-md"
              >
                <Minus className="size-3" aria-hidden />
              </Button>
              <Button
                size="icon"
                variant="outline"
                aria-label="Increment episode"
                onClick={() =>
                  onChange({
                    currentEpisode: entry.currentEpisode + 1,
                    status: entry.status === "want" || entry.status === "completed" ? "watching" : entry.status,
                  })
                }
                className="size-6 rounded-md"
              >
                <Plus className="size-3" aria-hidden />
              </Button>
            </span>
          </div>
          {pct !== null ? (
            <Progress
              value={pct}
              aria-label={`${pct}% of tracked episodes watched`}
              className="mt-2 h-1.5"
            />
          ) : (
            <p className="mt-2 text-[11px] text-muted-foreground/70">
              Visit the show&apos;s Episodes tab to load total counts.
            </p>
          )}
        </div>

        {/* Status select */}
        <div className="mt-3">
          <Select
            value={entry.status}
            onValueChange={(v) => onChange({ status: v as WatchStatus })}
          >
            <SelectTrigger
              aria-label={`Status for ${entry.show.name}`}
              className="h-8 rounded-lg text-xs"
            >
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {WATCH_STATUSES.map((s) => (
                <SelectItem key={s.value} value={s.value} className="text-xs">
                  <span className={cn("size-2 rounded-full", s.dot)} aria-hidden />
                  {s.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>
    </article>
  );
}
