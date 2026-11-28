"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Clock3, Loader2, Search, X } from "lucide-react";
import { searchShows } from "@/api/tvmaze";
import { useDebounce } from "@/hooks/useDebounce";
import { useFetch } from "@/hooks/useFetch";
import { hashHref, navigate } from "@/hooks/useHashRoute";
import { STORAGE_KEYS, SEARCH_DEBOUNCE_MS } from "@/lib/constants";
import type { TvmazeSearchResult } from "@/lib/types";
import { formatRating } from "@/utils/format";
import { readStored, writeStored } from "@/utils/storage";
import { cn } from "@/lib/utils";

const MAX_RECENT = 8;

function loadRecent(): string[] {
  const stored = readStored<string[]>(
    STORAGE_KEYS.recentSearches,
    (v) => (Array.isArray(v) ? v.filter((x) => typeof x === "string").slice(0, MAX_RECENT) : null),
  );
  return stored ?? [];
}

/**
 * Header search with debounced live suggestions, keyboard navigation,
 * and recent-search history (stored locally).
 */
export function SearchBar({
  autoFocus = false,
  onNavigate,
  className,
}: {
  autoFocus?: boolean;
  onNavigate?: () => void;
  className?: string;
}) {
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [recent, setRecent] = useState<string[]>([]);
  const [highlight, setHighlight] = useState(-1);
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const debounced = useDebounce(query.trim(), SEARCH_DEBOUNCE_MS);

  useEffect(() => setRecent(loadRecent()), []);

  const { data, loading } = useFetch<TvmazeSearchResult[]>(
    useCallback(
      (signal: AbortSignal) => (debounced ? searchShows(debounced, signal) : Promise.resolve({ data: [], offline: false })),
      [debounced],
    ),
    [debounced],
  );

  const suggestions = useMemo(() => (data ?? []).slice(0, 8), [data]);

  const rememberSearch = useCallback((q: string) => {
    const next = [q, ...loadRecent().filter((x) => x !== q)].slice(0, MAX_RECENT);
    writeStored(STORAGE_KEYS.recentSearches, next);
    setRecent(next);
  }, []);

  const go = useCallback(
    (to: string, remember?: string) => {
      if (remember) rememberSearch(remember);
      setOpen(false);
      // Keep the term visible when landing on the search results page
      // (like a search engine) so the URL query and input stay in sync.
      const isSearchPage = to.startsWith("/search");
      setQuery(isSearchPage && remember ? remember : "");
      if (!isSearchPage) inputRef.current?.blur();
      onNavigate?.();
      navigate(to);
    },
    [onNavigate, rememberSearch],
  );

  // Close on outside click / Escape.
  useEffect(() => {
    const onPointerDown = (e: PointerEvent) => {
      if (!containerRef.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, []);

  const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Escape") {
      setOpen(false);
      inputRef.current?.blur();
      return;
    }
    if (!suggestions.length) {
      if (e.key === "Enter" && query.trim()) go(`/search?q=${encodeURIComponent(query.trim())}`, query.trim());
      return;
    }
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setHighlight((h) => Math.min(h + 1, suggestions.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setHighlight((h) => Math.max(h - 1, -1));
    } else if (e.key === "Enter") {
      e.preventDefault();
      const picked = highlight >= 0 ? suggestions[highlight] : null;
      if (picked) go(`/show/${picked.show.id}`, query.trim());
      else if (query.trim()) go(`/search?q=${encodeURIComponent(query.trim())}`, query.trim());
    }
  };

  const showPanel = open && (query.trim().length > 0 || recent.length > 0);

  return (
    <div ref={containerRef} className={cn("relative", className)}>
      <div
        className={cn(
          "flex items-center gap-2 rounded-xl border border-border bg-card/80 px-3 transition-all focus-within:border-primary/60 focus-within:ring-2 focus-within:ring-ring/40",
          "h-10 w-full md:w-64 lg:w-72",
        )}
      >
        <Search className="size-4 shrink-0 text-muted-foreground" aria-hidden />
        <input
          ref={inputRef}
          type="search"
          role="combobox"
          aria-expanded={showPanel}
          aria-controls="search-suggestions"
          aria-autocomplete="list"
          aria-label="Search TV shows"
          placeholder="Search shows…"
          value={query}
          autoFocus={autoFocus}
          onChange={(e) => {
            setQuery(e.target.value);
            setOpen(true);
            setHighlight(-1);
          }}
          onFocus={() => setOpen(true)}
          onKeyDown={onKeyDown}
          className="w-full bg-transparent text-sm text-foreground placeholder:text-muted-foreground focus:outline-none [&::-webkit-search-cancel-button]:hidden"
        />
        {loading && query ? (
          <Loader2 className="size-4 shrink-0 animate-spin text-muted-foreground" aria-label="Searching" />
        ) : query ? (
          <button
            type="button"
            aria-label="Clear search"
            onClick={() => {
              setQuery("");
              inputRef.current?.focus();
            }}
            className="shrink-0 text-muted-foreground hover:text-foreground"
          >
            <X className="size-4" aria-hidden />
          </button>
        ) : null}
      </div>

      {showPanel ? (
        <div
          id="search-suggestions"
          role="listbox"
          aria-label="Search suggestions"
          className="absolute left-0 right-0 top-12 z-50 overflow-hidden rounded-xl border border-border bg-popover shadow-2xl shadow-black/40"
        >
          {query.trim() ? (
            <>
              {suggestions.map((result, i) => (
                <a
                  key={result.show.id}
                  role="option"
                  aria-selected={i === highlight}
                  href={hashHref(`/show/${result.show.id}`)}
                  onClick={(e) => {
                    e.preventDefault();
                    go(`/show/${result.show.id}`, query.trim());
                  }}
                  className={cn(
                    "flex items-center gap-3 px-3 py-2 text-sm transition-colors",
                    i === highlight ? "bg-accent text-accent-foreground" : "hover:bg-accent",
                  )}
                >
                  {result.show.image?.medium ? (
                     
                    <img
                      src={result.show.image.medium}
                      alt=""
                      loading="lazy"
                      className="h-12 w-8 shrink-0 rounded-md object-cover"
                    />
                  ) : (
                    <span className="h-12 w-8 shrink-0 rounded-md bg-muted" aria-hidden />
                  )}
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-medium text-foreground">{result.show.name}</span>
                    <span className="block truncate text-xs text-muted-foreground">
                      {result.show.premiered?.slice(0, 4) ?? "—"} ·{" "}
                      {result.show.genres?.[0] ?? "Series"} · ★ {formatRating(result.show.rating?.average)}
                    </span>
                  </span>
                </a>
              ))}
              <button
                type="button"
                onClick={() => go(`/search?q=${encodeURIComponent(query.trim())}`, query.trim())}
                className="w-full border-t border-border bg-muted/40 px-3 py-2.5 text-left text-sm font-medium text-primary hover:bg-accent"
              >
                See all results for “{query.trim()}”
              </button>
            </>
          ) : (
            <div className="p-2">
              <p className="flex items-center gap-1.5 px-2 pb-1.5 pt-1 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                <Clock3 className="size-3.5" aria-hidden /> Recent searches
              </p>
              {recent.map((q) => (
                <button
                  key={q}
                  type="button"
                  onClick={() => go(`/search?q=${encodeURIComponent(q)}`, q)}
                  className="flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-left text-sm text-foreground hover:bg-accent"
                >
                  <Search className="size-3.5 text-muted-foreground" aria-hidden />
                  {q}
                </button>
              ))}
            </div>
          )}
        </div>
      ) : null}
    </div>
  );
}
