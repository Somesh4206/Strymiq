"use client";

import { useEffect } from "react";

/**
 * Registers the service worker for the PWA offline shell.
 * The SW is network-first for navigations/API and cache-only for
 * static images, so it never serves a stale authenticated view.
 */
export function RegisterServiceWorker() {
  useEffect(() => {
    if (typeof window === "undefined") return;
    if (!("serviceWorker" in navigator)) return;

    const register = () => {
      navigator.serviceWorker
        .register("/sw.js", { scope: "/" })
        .catch(() => {
          /* SW registration is best-effort; the app works without it */
        });
    };

    if (document.readyState === "complete") register();
    else window.addEventListener("load", register, { once: true });

    return () => window.removeEventListener("load", register);
  }, []);

  return null;
}
