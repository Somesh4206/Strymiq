"use client";

import { useCallback, useEffect, useMemo, useState } from "react";

/**
 * Hash-based client router for Strymiq's single-route SPA.
 * Routes look like #/browse?genres=Drama — fully shareable and
 * back/forward friendly without extra Next.js pages.
 */

export interface HashRoute {
  /** Path segments, e.g. ["show", "82"]. */
  segments: string[];
  /** Raw query params (without the leading '?'). */
  query: URLSearchParams;
  /** Full path incl. query, e.g. "/search?q=dark". */
  full: string;
}

function parseHash(hash: string): HashRoute {
  const raw = hash.replace(/^#/, "") || "/";
  const clean = raw.startsWith("/") ? raw : `/${raw}`;
  const [pathPart, queryPart] = clean.split("?");
  const segments = pathPart!.split("/").filter(Boolean).map(decodeURIComponent);
  const query = new URLSearchParams(queryPart ?? "");
  return { segments, query, full: clean };
}

export function navigate(to: string, opts: { replace?: boolean } = {}): void {
  const target = to.startsWith("#") ? to : `#${to.startsWith("/") ? to : `/${to}`}`;
  if (opts.replace) {
    window.history.replaceState(null, "", target);
    window.dispatchEvent(new HashChangeEvent("hashchange"));
  } else {
    window.location.hash = target;
  }
}

const EMPTY_ROUTE: HashRoute = { segments: [], query: new URLSearchParams(), full: "/" };

export function useHashRoute(): HashRoute & { navigate: typeof navigate } {
  // SSR renders the "/" route; the real hash is picked up in the effect
  // below (keeps server/client output identical — no hydration mismatch).
  const [route, setRoute] = useState<HashRoute>(EMPTY_ROUTE);

  useEffect(() => {
    const onChange = () => setRoute(parseHash(window.location.hash));
    onChange();
    window.addEventListener("hashchange", onChange);
    return () => window.removeEventListener("hashchange", onChange);
  }, []);

  const nav = useCallback((to: string, opts?: { replace?: boolean }) => navigate(to, opts), []);

  return useMemo(() => ({ ...route, navigate: nav }), [route, nav]);
}

/** Anchor that keeps hash routing + keyboard/AT semantics of a real link. */
export function hashHref(to: string): string {
  return `#${to.startsWith("/") ? to : `/${to}`}`;
}
