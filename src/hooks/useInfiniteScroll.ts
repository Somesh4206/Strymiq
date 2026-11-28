"use client";

import { useEffect, useRef } from "react";

/**
 * Infinite-scroll sentinel. Calls `onLoadMore` when the sentinel element
 * scrolls into view and `canLoadMore` is true.
 */
export function useInfiniteScroll(
  onLoadMore: () => void,
  canLoadMore: boolean,
  loading: boolean,
): React.RefObject<HTMLDivElement | null> {
  const sentinelRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const el = sentinelRef.current;
    if (!el || !canLoadMore) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting && !loading) {
          onLoadMore();
        }
      },
      { rootMargin: "600px 0px" },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [onLoadMore, canLoadMore, loading]);

  return sentinelRef;
}
