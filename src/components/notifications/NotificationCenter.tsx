"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { Bell, BellRing, CalendarPlus, Tv } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { fetchSchedule } from "@/api/tvmaze";
import { useFetch } from "@/hooks/useFetch";
import { hashHref, navigate } from "@/hooks/useHashRoute";
import { STORAGE_KEYS } from "@/lib/constants";
import type { TvmazeScheduleItem } from "@/lib/types";
import { usePrefs } from "@/context/PrefsContext";
import { useWatchlist } from "@/context/WatchlistContext";
import { episodeLabel, todayISO } from "@/utils/notification-utils";
import { timeAgo } from "@/utils/format";
import { readStored, writeStored } from "@/utils/storage";
import { cn } from "@/lib/utils";

interface AppNotification {
  id: string;
  kind: "episode" | "premiere";
  title: string;
  body: string;
  showId: number;
  at: string;
}

/**
 * In-app notification center: new-episode alerts for watchlist shows and
 * premiere reminders, derived from today's live schedule. Seen markers are
 * stored locally. Push/email preferences live in Settings.
 */
export function NotificationBell() {
  const [open, setOpen] = useState(false);
  const { entries } = useWatchlist();
  const { prefs } = usePrefs();
  const [seen, setSeen] = useState<Set<string>>(new Set());

  const { data: schedule } = useFetch<TvmazeScheduleItem[]>(
    useCallback((signal: AbortSignal) => fetchSchedule(signal), []),
    [],
  );

  useEffect(() => {
    const stored = readStored<string[]>(
      STORAGE_KEYS.seenNotifications,
      (v) => (Array.isArray(v) ? v.filter((x) => typeof x === "string") : null),
    );
    if (stored) setSeen(new Set(stored));
  }, []);

  const notifications = useMemo<AppNotification[]>(() => {
    if (!schedule?.length) return [];
    const tracked = new Map(
      entries
        .filter((e) => e.status === "watching" || e.status === "want")
        .map((e) => [e.showId, e]),
    );
    const today = todayISO();

    const list: AppNotification[] = [];
    for (const item of schedule) {
      const entry = tracked.get(item.show?.id);
      if (!entry) continue;

      if (item.airdate === today) {
        if (item.season === 1 && item.number === 1) {
          if (prefs.notifications.premieres) {
            list.push({
              id: `premiere:${item.id}`,
              kind: "premiere",
              title: `${item.show.name} premieres today`,
              body: `Season 1 begins${item.airtime ? ` at ${item.airtime}` : ""} — you wanted to watch this.`,
              showId: item.show.id,
              at: item.airstamp ?? new Date().toISOString(),
            });
          }
        } else if (prefs.notifications.newEpisodes) {
          list.push({
            id: `episode:${item.id}`,
            kind: "episode",
            title: `New episode of ${item.show.name}`,
            body: `${episodeLabel(item.season, item.number)} airs today${item.airtime ? ` at ${item.airtime}` : ""}. You're on ${episodeLabel(entry.currentSeason, entry.currentEpisode)}.`,
            showId: item.show.id,
            at: item.airstamp ?? new Date().toISOString(),
          });
        }
      }
    }
    return list.slice(0, 20);
  }, [schedule, entries, prefs.notifications.newEpisodes, prefs.notifications.premieres]);

  const unread = notifications.filter((n) => !seen.has(n.id)).length;

  const markAllRead = () => {
    const next = new Set([...seen, ...notifications.map((n) => n.id)]);
    setSeen(next);
    writeStored(STORAGE_KEYS.seenNotifications, [...next]);
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          aria-label={`Notifications${unread ? `, ${unread} unread` : ""}`}
          className="relative size-10 rounded-xl text-muted-foreground hover:text-foreground"
        >
          {unread > 0 ? (
            <BellRing className="size-5 text-primary" aria-hidden />
          ) : (
            <Bell className="size-5" aria-hidden />
          )}
          {unread > 0 ? (
            <span
              aria-hidden
              className="absolute -right-0.5 -top-0.5 flex size-4.5 min-w-4.5 items-center justify-center rounded-full bg-primary px-1 text-[10px] font-bold text-primary-foreground"
            >
              {unread > 9 ? "9+" : unread}
            </span>
          ) : null}
        </Button>
      </PopoverTrigger>

      <PopoverContent align="end" className="w-80 p-0 sm:w-96">
        <div className="flex items-center justify-between border-b border-border px-4 py-3">
          <p className="text-sm font-semibold text-foreground">Notifications</p>
          {notifications.length > 0 ? (
            <button
              type="button"
              onClick={markAllRead}
              className="text-xs font-medium text-primary hover:underline"
            >
              Mark all read
            </button>
          ) : null}
        </div>

        <div className="max-h-96 overflow-y-auto">
          {notifications.length === 0 ? (
            <div className="px-4 py-10 text-center text-sm text-muted-foreground">
              <Tv className="mx-auto mb-2 size-8 opacity-50" aria-hidden />
              No new episodes for your watchlist today.
              <br />
              Track shows to get alerts here.
            </div>
          ) : (
            notifications.map((n) => (
              <a
                key={n.id}
                href={hashHref(`/show/${n.showId}`)}
                onClick={(e) => {
                  e.preventDefault();
                  setOpen(false);
                  navigate(`/show/${n.showId}`);
                }}
                className={cn(
                  "flex gap-3 border-b border-border/60 px-4 py-3 transition-colors last:border-0 hover:bg-accent",
                  !seen.has(n.id) && "bg-primary/5",
                )}
              >
                <span
                  className={cn(
                    "mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg",
                    n.kind === "premiere"
                      ? "bg-violet-500/15 text-violet-300"
                      : "bg-emerald-500/15 text-emerald-300",
                  )}
                >
                  {n.kind === "premiere" ? (
                    <CalendarPlus className="size-4" aria-hidden />
                  ) : (
                    <Tv className="size-4" aria-hidden />
                  )}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-medium text-foreground">{n.title}</span>
                  <span className="mt-0.5 block text-xs leading-relaxed text-muted-foreground">{n.body}</span>
                  <span className="mt-1 block text-[11px] text-muted-foreground/70">{timeAgo(n.at)}</span>
                </span>
              </a>
            ))
          )}
        </div>

        <p className="border-t border-border px-4 py-2 text-[11px] text-muted-foreground">
          Alerts are generated from today&apos;s TVMaze schedule. Configure them in{" "}
          <a
            href={hashHref("/settings")}
            onClick={(e) => {
              e.preventDefault();
              setOpen(false);
              navigate("/settings");
            }}
            className="text-primary hover:underline"
          >
            Settings
          </a>
          .
        </p>
      </PopoverContent>
    </Popover>
  );
}
