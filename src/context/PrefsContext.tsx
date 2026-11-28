"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { STORAGE_KEYS } from "@/lib/constants";
import type { UserPrefs } from "@/lib/types";
import { validatePrefs, writeStored } from "@/utils/storage";
import { useAuth } from "@/context/AuthContext";

export const DEFAULT_PREFS: UserPrefs = {
  favoriteGenres: [],
  excludedGenres: [],
  preferredLanguage: "",
  minRating: 0,
  onlyCompleted: false,
  notifications: { newEpisodes: true, premieres: true, email: false },
};

interface PrefsContextValue {
  prefs: UserPrefs;
  hydrated: boolean;
  setPrefs: (patch: Partial<UserPrefs>) => void;
  resetPrefs: () => void;
}

const PrefsContext = createContext<PrefsContextValue | null>(null);

export function PrefsProvider({ children }: { children: ReactNode }) {
  const { user, updateProfile } = useAuth();
  const [prefs, setPrefsState] = useState<UserPrefs>(DEFAULT_PREFS);
  const [hydrated, setHydrated] = useState(false);

  // Guest preferences hydrate from localStorage; signed-in users hydrate
  // from their profile. Profile wins when both exist (it is the synced copy).
  useEffect(() => {
    let stored: UserPrefs | null = null;
    try {
      const raw = window.localStorage.getItem(STORAGE_KEYS.prefs);
      if (raw) stored = validatePrefs(JSON.parse(raw));
    } catch {
      stored = null;
    }
    if (user?.prefs) {
      setPrefsState({ ...DEFAULT_PREFS, ...user.prefs });
      if (stored) {
        // Keep the server copy authoritative but mirror locally for guests.
        writeStored(STORAGE_KEYS.prefs, { ...DEFAULT_PREFS, ...user.prefs });
      }
    } else if (stored) {
      setPrefsState(stored);
    }
    setHydrated(true);
  }, [user?.id]);  

  const setPrefs = useCallback(
    (patch: Partial<UserPrefs>) => {
      setPrefsState((prev) => {
        const next: UserPrefs = {
          ...prev,
          ...patch,
          notifications: { ...prev.notifications, ...(patch.notifications ?? {}) },
        };
        writeStored(STORAGE_KEYS.prefs, next);
        if (user) {
          updateProfile({ prefs: next }).catch(() => undefined);
        }
        return next;
      });
    },
    [user, updateProfile],
  );

  const resetPrefs = useCallback(() => setPrefs(DEFAULT_PREFS), [setPrefs]);

  const value = useMemo<PrefsContextValue>(
    () => ({ prefs, hydrated, setPrefs, resetPrefs }),
    [prefs, hydrated, setPrefs, resetPrefs],
  );

  return <PrefsContext.Provider value={value}>{children}</PrefsContext.Provider>;
}

export function usePrefs(): PrefsContextValue {
  const ctx = useContext(PrefsContext);
  if (!ctx) throw new Error("usePrefs must be used inside PrefsProvider");
  return ctx;
}
