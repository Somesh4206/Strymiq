"use client";

import { Filter, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { GENRES, LANGUAGES, STATUS_BUCKETS } from "@/lib/constants";
import { cn } from "@/lib/utils";

export interface CatalogueFilters {
  genres: string[];
  status: string; // "" | running | ended | tbd
  language: string; // "" = any
  yearFrom: number; // 0 = any
  yearTo: number; // 0 = any
  minRating: number; // 0-10
}

export const EMPTY_FILTERS: CatalogueFilters = {
  genres: [],
  status: "",
  language: "",
  yearFrom: 0,
  yearTo: 0,
  minRating: 0,
};

const CURRENT_YEAR = new Date().getFullYear();

export function countActiveFilters(f: CatalogueFilters): number {
  let n = 0;
  if (f.genres.length) n += 1;
  if (f.status) n += 1;
  if (f.language) n += 1;
  if (f.yearFrom || f.yearTo) n += 1;
  if (f.minRating > 0) n += 1;
  return n;
}

export function filtersToQuery(f: CatalogueFilters, sort: string): string {
  const sp = new URLSearchParams();
  if (f.genres.length) sp.set("genres", f.genres.join(","));
  if (f.status) sp.set("status", f.status);
  if (f.language) sp.set("language", f.language);
  if (f.yearFrom) sp.set("yearFrom", String(f.yearFrom));
  if (f.yearTo) sp.set("yearTo", String(f.yearTo));
  if (f.minRating > 0) sp.set("minRating", String(f.minRating));
  if (sort && sort !== "popularity") sp.set("sort", sort);
  return sp.toString();
}

export function queryToFilters(sp: URLSearchParams): { filters: CatalogueFilters; sort: string } {
  const genres = (sp.get("genres") ?? "")
    .split(",")
    .map((g) => g.trim())
    .filter((g) => (GENRES as readonly string[]).includes(g))
    .slice(0, 6);
  const status = STATUS_BUCKETS.some((s) => s.value === sp.get("status"))
    ? (sp.get("status") as string)
    : "";
  const language = (LANGUAGES as readonly string[]).includes(sp.get("language") ?? "")
    ? (sp.get("language") as string)
    : "";
  const yearFrom = clampYear(sp.get("yearFrom"));
  const yearTo = clampYear(sp.get("yearTo"));
  const minRating = Math.min(10, Math.max(0, Number(sp.get("minRating")) || 0));
  const sort = sp.get("sort") ?? "popularity";
  return {
    filters: { genres, status, language, yearFrom, yearTo, minRating },
    sort: Number.isFinite(Number(sort)) ? "popularity" : sort,
  };
}

function clampYear(raw: string | null): number {
  const n = Number(raw);
  if (!Number.isFinite(n) || n <= 0) return 0;
  return Math.min(CURRENT_YEAR + 1, Math.max(1930, Math.round(n)));
}

/** The shared filter panel (Browse sidebar / Search refinements). */
export function BrowseFiltersPanel({
  value,
  onChange,
  className,
}: {
  value: CatalogueFilters;
  onChange: (next: CatalogueFilters) => void;
  className?: string;
}) {
  const toggleGenre = (genre: string) => {
    const next = value.genres.includes(genre)
      ? value.genres.filter((g) => g !== genre)
      : [...value.genres, genre].slice(0, 6);
    onChange({ ...value, genres: next });
  };

  return (
    <div className={cn("space-y-6", className)}>
      <div>
        <h3 className="mb-3 flex items-center gap-2 text-sm font-semibold text-foreground">
          <Filter className="size-4 text-primary" aria-hidden />
          Genres
        </h3>
        <div className="flex flex-wrap gap-2" role="group" aria-label="Genre filters">
          {GENRES.map((genre) => {
            const active = value.genres.includes(genre);
            return (
              <button
                key={genre}
                type="button"
                aria-pressed={active}
                onClick={() => toggleGenre(genre)}
                className={cn(
                  "rounded-full border px-3 py-1 text-xs font-medium transition-colors",
                  active
                    ? "border-primary/60 bg-primary/20 text-primary"
                    : "border-border bg-card text-muted-foreground hover:border-primary/40 hover:text-foreground",
                )}
              >
                {genre}
              </button>
            );
          })}
        </div>
        {value.genres.length > 1 ? (
          <p className="mt-2 text-[11px] text-muted-foreground">Shows must match all selected genres.</p>
        ) : null}
      </div>

      <div>
        <h3 className="mb-3 text-sm font-semibold text-foreground">Status</h3>
        <div className="flex flex-wrap gap-2" role="group" aria-label="Status filter">
          <StatusPill
            label="Any"
            active={!value.status}
            onClick={() => onChange({ ...value, status: "" })}
          />
          {STATUS_BUCKETS.map((s) => (
            <StatusPill
              key={s.value}
              label={s.label}
              active={value.status === s.value}
              onClick={() => onChange({ ...value, status: value.status === s.value ? "" : s.value })}
            />
          ))}
        </div>
      </div>

      <div>
        <h3 className="mb-3 text-sm font-semibold text-foreground">Language</h3>
        <Select
          value={value.language || "any"}
          onValueChange={(v) => onChange({ ...value, language: v === "any" ? "" : v })}
        >
          <SelectTrigger className="w-full rounded-xl" aria-label="Language filter">
            <SelectValue placeholder="Any language" />
          </SelectTrigger>
          <SelectContent className="max-h-72">
            <SelectItem value="any">Any language</SelectItem>
            {LANGUAGES.map((lang) => (
              <SelectItem key={lang} value={lang}>
                {lang}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div>
        <h3 className="mb-3 text-sm font-semibold text-foreground">Premiere year</h3>
        <div className="flex items-center gap-2">
          <YearSelect
            label="From"
            value={value.yearFrom}
            onChange={(v) => onChange({ ...value, yearFrom: v })}
          />
          <span className="text-muted-foreground" aria-hidden>–</span>
          <YearSelect
            label="To"
            value={value.yearTo}
            onChange={(v) => onChange({ ...value, yearTo: v })}
          />
        </div>
      </div>

      <div>
        <div className="mb-3 flex items-center justify-between">
          <h3 className="text-sm font-semibold text-foreground">Minimum rating</h3>
          <span className="text-sm font-bold text-primary" aria-live="polite">
            {value.minRating > 0 ? value.minRating.toFixed(1) : "Any"}
          </span>
        </div>
        <Slider
          value={[value.minRating]}
          min={0}
          max={9.5}
          step={0.5}
          onValueChange={([v]) => onChange({ ...value, minRating: v })}
          aria-label="Minimum rating filter"
        />
      </div>
    </div>
  );
}

function StatusPill({ label, active, onClick }: { label: string; active: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={cn(
        "rounded-full border px-3 py-1 text-xs font-medium transition-colors",
        active
          ? "border-primary/60 bg-primary/20 text-primary"
          : "border-border bg-card text-muted-foreground hover:border-primary/40 hover:text-foreground",
      )}
    >
      {label}
    </button>
  );
}

function YearSelect({
  label,
  value,
  onChange,
}: {
  label: string;
  value: number;
  onChange: (v: number) => void;
}) {
  return (
    <div className="flex-1">
      <Label className="sr-only">{label} year</Label>
      <Select
        value={value ? String(value) : "any"}
        onValueChange={(v) => onChange(v === "any" ? 0 : Number(v))}
      >
        <SelectTrigger className="w-full rounded-xl" aria-label={`${label} year`}>
          <SelectValue placeholder={label} />
        </SelectTrigger>
        <SelectContent className="max-h-72">
          <SelectItem value="any">Any</SelectItem>
          {Array.from({ length: CURRENT_YEAR - 1949 }, (_, i) => {
            const year = CURRENT_YEAR + 1 - i;
            return (
              <SelectItem key={year} value={String(year)}>
                {year}
              </SelectItem>
            );
          })}
        </SelectContent>
      </Select>
    </div>
  );
}

/** Active-filter summary chips with a clear-all control. */
export function ActiveFilterChips({
  filters,
  onChange,
}: {
  filters: CatalogueFilters;
  onChange: (next: CatalogueFilters) => void;
}) {
  const chips: { label: string; clear: () => void }[] = [];
  if (filters.genres.length) {
    chips.push({
      label: `Genres: ${filters.genres.join(" + ")}`,
      clear: () => onChange({ ...filters, genres: [] }),
    });
  }
  if (filters.status) {
    const label = STATUS_BUCKETS.find((s) => s.value === filters.status)?.label ?? filters.status;
    chips.push({ label: `Status: ${label}`, clear: () => onChange({ ...filters, status: "" }) });
  }
  if (filters.language) {
    chips.push({ label: `Language: ${filters.language}`, clear: () => onChange({ ...filters, language: "" }) });
  }
  if (filters.yearFrom || filters.yearTo) {
    chips.push({
      label: `Years: ${filters.yearFrom || "…"} – ${filters.yearTo || "…"}`,
      clear: () => onChange({ ...filters, yearFrom: 0, yearTo: 0 }),
    });
  }
  if (filters.minRating > 0) {
    chips.push({
      label: `Rated ≥ ${filters.minRating.toFixed(1)}`,
      clear: () => onChange({ ...filters, minRating: 0 }),
    });
  }

  if (!chips.length) return null;

  return (
    <div className="flex flex-wrap items-center gap-2" aria-label="Active filters">
      {chips.map((chip) => (
        <span
          key={chip.label}
          className="inline-flex items-center gap-1 rounded-full border border-primary/40 bg-primary/10 py-1 pl-3 pr-1.5 text-xs font-medium text-primary"
        >
          {chip.label}
          <button
            type="button"
            aria-label={`Remove filter: ${chip.label}`}
            onClick={chip.clear}
            className="rounded-full p-0.5 hover:bg-primary/25"
          >
            <X className="size-3" aria-hidden />
          </button>
        </span>
      ))}
      <button
        type="button"
        onClick={() => onChange(EMPTY_FILTERS)}
        className="text-xs font-medium text-muted-foreground underline underline-offset-2 hover:text-foreground"
      >
        Clear all
      </button>
    </div>
  );
}

export { Button };
