"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { readStored, writeStored } from "@/utils/storage";

/**
 * localStorage-backed state. Values are validated on load; corrupted
 * data is discarded instead of crashing the app. Writes are best-effort
 * (private-mode quota failures are swallowed).
 */
export function useLocalStorage<T>(
  key: string,
  validate: (v: unknown) => T | null,
  fallback: T,
): [T, (value: T | ((prev: T) => T)) => void, boolean] {
  const [value, setValue] = useState<T>(fallback);
  const [hydrated, setHydrated] = useState(false);
  const keyRef = useRef(key);

  // Keep the ref fresh outside of render (declared before consumers below).
  useEffect(() => {
    keyRef.current = key;
  }, [key]);

  // Hydrate after mount (never during SSR to avoid hydration mismatch).
  useEffect(() => {
    const stored = readStored<T>(key, validate);
    if (stored !== null) setValue(stored);
    setHydrated(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const update = useCallback(
    (next: T | ((prev: T) => T)) => {
      setValue((prev) => {
        const resolved = typeof next === "function" ? (next as (p: T) => T)(prev) : next;
        writeStored(keyRef.current, resolved);
        return resolved;
      });
    },
    [],
  );

  return [value, update, hydrated];
}
