"use client";

import { useEffect } from "react";

/** Sets the browser tab title (restores the default on unmount). */
export function useDocumentTitle(title: string | undefined): void {
  useEffect(() => {
    if (!title) return;
    const previous = document.title;
    document.title = `${title} · Strymiq`;
    return () => {
      document.title = previous;
    };
  }, [title]);
}
