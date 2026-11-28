"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { toast } from "sonner";
import { apiDelete, apiGet, apiPut } from "@/api/httpClient";
import { ENDPOINTS } from "@/api/endpoints";
import { STORAGE_KEYS, WATCH_STATUS_MAP } from "@/lib/constants";
import type { TvmazeShow, UserPrefs, WatchStatus, WatchlistEntry } from "@/lib/types";
import {
  validateWatchlistArray,
  validateWatchlistEntry,
  writeStored,
} from "@/utils/storage";
import { useAuth } from "@/context/AuthContext";

const SYNC_DEBOUNCE_MS = 1200;

interface WatchlistContextValue {
  entries: WatchlistEntry[];
  hydrated: boolean;
  isSaved: (showId: number) => boolean;
  entryOf: (showId: number) => WatchlistEntry | undefined;
  addShow: (show: TvmazeShow, status?: WatchStatus) => void;
  updateEntry: (showId: number, patch: Partial<WatchlistEntry>) => void;
  setSnapshot: (show: TvmazeShow, totalEpisodes: number) => void;
  removeShow: (showId: number) => void;
  importEntries: (raw: unknown) => { added: number; updated: number; skipped: number };
  exportJson: () => string;
  /** Re-fetch the server copy and merge it into local state (e.g. after a TVMaze import). */
  reloadFromServer: () => Promise<void>;
  syncState: "idle" | "syncing" | "error";
}

const WatchlistContext = createContext<WatchlistContextValue | null>(null);

function toSummary(show: TvmazeShow): WatchlistEntry["show"] {
  return {
    id: show.id,
    name: show.name,
    image: show.image ?? null,
    rating: show.rating?.average ?? null,
    genres: show.genres ?? [],
    status: show.status ?? "",
    premiered: show.premiered ?? null,
    language: show.language ?? null,
    network: show.network?.name ?? show.webChannel?.name ?? null,
    runtime: show.averageRuntime ?? show.runtime ?? null,
  };
}

/** Per-showId merge keeping the newest edit — conflict-safe sync core. */
function mergeEntries(
  local: WatchlistEntry[],
  remote: WatchlistEntry[],
): WatchlistEntry[] {
  const map = new Map<number, WatchlistEntry>();
  for (const entry of local) map.set(entry.showId, entry);
  for (const entry of remote) {
    const existing = map.get(entry.showId);
    if (!existing || entry.updatedAt > existing.updatedAt) {
      // Prefer whichever side has a real show snapshot.
      map.set(entry.showId, {
        ...entry,
        show: entry.show?.name ? entry.show : existing?.show ?? entry.show,
      });
    }
  }
  return [...map.values()].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
}

export function WatchlistProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const [entries, setEntries] = useState<WatchlistEntry[]>([]);
  const [hydrated, setHydrated] = useState(false);
  const [syncState, setSyncState] = useState<"idle" | "syncing" | "error">("idle");
  const pendingSync = useRef<Map<number, WatchlistEntry>>(new Map());
  const syncTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // ---- Guest persistence (localStorage) ----
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEYS.watchlist);
      if (raw) {
        const parsed = validateWatchlistArray(JSON.parse(raw));
        if (parsed) setEntries(parsed);
      }
    } catch {
      /* corrupted storage is ignored */
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    writeStored(STORAGE_KEYS.watchlist, entries);
  }, [entries, hydrated]);

  // ---- Cloud sync on sign-in: fetch remote, merge, push local additions ----
  const userId = user?.id ?? null;
  const lastUserId = useRef<string | null>(null);

  const reloadFromServer = useCallback(async () => {
    const res = await apiGet<{ entries: unknown[] }>(ENDPOINTS.watchlist, { ttlMs: 0 });
    const remote = (res.entries ?? [])
      .map(validateWatchlistEntry)
      .filter((e): e is WatchlistEntry => e !== null);
    setEntries((local) => {
      const merged = mergeEntries(local, remote);
      // Push anything the server doesn't know about yet (guest additions).
      const remoteIds = new Set(remote.map((e) => e.showId));
      const toPush = merged.filter(
        (e) => !remoteIds.has(e.showId) || e.updatedAt > (remote.find((r) => r.showId === e.showId)?.updatedAt ?? ""),
      );
      if (toPush.length) {
        apiPut(ENDPOINTS.watchlist, { entries: toPush }).catch(() => undefined);
      }
      return merged;
    });
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    if (userId === lastUserId.current) return;
    lastUserId.current = userId;

    if (!userId) return; // signed out — localStorage remains the source of truth

    let cancelled = false;
    (async () => {
      setSyncState("syncing");
      try {
        await reloadFromServer();
        if (!cancelled) setSyncState("idle");
      } catch {
        if (!cancelled) setSyncState("error");
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [userId, hydrated, reloadFromServer]);

  // ---- Debounced push of changed entries ----
  const scheduleSync = useCallback(
    (entry: WatchlistEntry) => {
      if (!userId) return;
      pendingSync.current.set(entry.showId, entry);
      if (syncTimer.current) clearTimeout(syncTimer.current);
      syncTimer.current = setTimeout(() => {
        const batch = [...pendingSync.current.values()];
        pendingSync.current.clear();
        if (!batch.length) return;
        setSyncState("syncing");
        apiPut(ENDPOINTS.watchlist, { entries: batch })
          .then(() => setSyncState("idle"))
          .catch(() => setSyncState("error"));
      }, SYNC_DEBOUNCE_MS);
    },
    [userId],
  );

  useEffect(() => {
    return () => {
      if (syncTimer.current) clearTimeout(syncTimer.current);
    };
  }, []);

  // ---- Mutations ----
  const addShow = useCallback(
    (show: TvmazeShow, status: WatchStatus = "want") => {
      setEntries((prev) => {
        if (prev.some((e) => e.showId === show.id)) return prev;
        const now = new Date().toISOString();
        const entry: WatchlistEntry = {
          showId: show.id,
          addedAt: now,
          updatedAt: now,
          status,
          rating: null,
          currentSeason: 1,
          currentEpisode: 0,
          totalEpisodes: show._embedded?.episodes?.length ?? 0,
          show: toSummary(show),
        };
        scheduleSync(entry);
        return [entry, ...prev];
      });
      toast.success(`Added “${show.name}” to your watchlist`);
    },
    [scheduleSync],
  );

  const updateEntry = useCallback(
    (showId: number, patch: Partial<WatchlistEntry>) => {
      setEntries((prev) =>
        prev.map((e) => {
          if (e.showId !== showId) return e;
          const next: WatchlistEntry = {
            ...e,
            ...patch,
            showId, // never allow id drift
            updatedAt: new Date().toISOString(),
          };
          scheduleSync(next);
          return next;
        }),
      );
    },
    [scheduleSync],
  );

  const setSnapshot = useCallback((show: TvmazeShow, totalEpisodes: number) => {
    setEntries((prev) => {
      const entry = prev.find((e) => e.showId === show.id);
      if (!entry) return prev;
      const needsUpdate =
        totalEpisodes > 0 && totalEpisodes !== entry.totalEpisodes;
      const next: WatchlistEntry = needsUpdate
        ? { ...entry, totalEpisodes, updatedAt: new Date().toISOString() }
        : entry;
      if (needsUpdate) scheduleSync(next);
      return prev.map((e) => (e.showId === show.id ? next : e));
    });
  }, [scheduleSync]);

  const removeShow = useCallback(
    (showId: number) => {
      setEntries((prev) => {
        const target = prev.find((e) => e.showId === showId);
        if (target) toast(`Removed “${target.show.name}” from your watchlist`);
        return prev.filter((e) => e.showId !== showId);
      });
      if (userId) {
        apiDelete(`${ENDPOINTS.watchlist}?showId=${showId}`).catch(() => setSyncState("error"));
      }
    },
    [userId],
  );

  const importEntries = useCallback((raw: unknown) => {
    let added = 0;
    let updated = 0;
    let skipped = 0;

    const incoming = Array.isArray(raw)
      ? raw.map(validateWatchlistEntry).filter((e): e is WatchlistEntry => e !== null)
      : [];
    if (!incoming.length) return { added: 0, updated: 0, skipped: 0 };

    setEntries((prev) => {
      const map = new Map(prev.map((e) => [e.showId, e]));
      for (const entry of incoming) {
        const existing = map.get(entry.showId);
        if (!existing) {
          map.set(entry.showId, entry);
          added++;
        } else if (entry.updatedAt > existing.updatedAt) {
          map.set(entry.showId, entry);
          updated++;
        } else {
          skipped++;
        }
      }
      const merged = [...map.values()].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
      if (userId) {
        apiPut(ENDPOINTS.watchlist, { entries: merged }).catch(() => setSyncState("error"));
      }
      return merged;
    });

    return { added, updated, skipped };
  }, [userId]);

  const exportJson = useCallback(() => {
    const payload = {
      app: "Strymiq",
      version: 1,
      exportedAt: new Date().toISOString(),
      entries: entries.map((e) => ({
        ...e,
        statusLabel: WATCH_STATUS_MAP[e.status]?.label,
      })),
    };
    return JSON.stringify(payload, null, 2);
  }, [entries]);

  const value = useMemo<WatchlistContextValue>(
    () => ({
      entries,
      hydrated,
      isSaved: (showId) => entries.some((e) => e.showId === showId),
      entryOf: (showId) => entries.find((e) => e.showId === showId),
      addShow,
      updateEntry,
      setSnapshot,
      removeShow,
      importEntries,
      exportJson,
      reloadFromServer,
      syncState,
    }),
    [entries, hydrated, addShow, updateEntry, setSnapshot, removeShow, importEntries, exportJson, reloadFromServer, syncState],
  );

  return <WatchlistContext.Provider value={value}>{children}</WatchlistContext.Provider>;
}

export function useWatchlist(): WatchlistContextValue {
  const ctx = useContext(WatchlistContext);
  if (!ctx) throw new Error("useWatchlist must be used inside WatchlistProvider");
  return ctx;
}

export type { UserPrefs };
