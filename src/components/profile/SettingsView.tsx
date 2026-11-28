"use client";

import { useEffect, useState } from "react";
import { Bell, KeyRound, SlidersHorizontal, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { GENRES, LANGUAGES } from "@/lib/constants";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useAuth } from "@/context/AuthContext";
import { usePrefs } from "@/context/PrefsContext";
import { CalendarFeedCard, TvmazeSyncCard } from "@/components/settings/TvmazeSyncCard";
import { JellyfinCard } from "@/components/settings/JellyfinCard";
import { hashHref } from "@/hooks/useHashRoute";
import { useDocumentTitle } from "@/hooks/useDocumentTitle";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

/**
 * Settings: recommendation preferences, notification preferences, and
 * account security — persisted locally for guests and to the profile
 * for signed-in users.
 */
export function SettingsView() {
  useDocumentTitle("Settings");
  const { user, changePassword } = useAuth();
  const { prefs, setPrefs } = usePrefs();

  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!user) {
      setCurrent("");
      setNext("");
    }
  }, [user]);

  const toggleGenreList = (key: "favoriteGenres" | "excludedGenres", genre: string) => {
    const list = prefs[key];
    const nextList = list.includes(genre)
      ? list.filter((g) => g !== genre)
      : [...list, genre].slice(0, 12);
    setPrefs({ [key]: nextList });
  };

  const changePasswordSubmit = async () => {
    setBusy(true);
    try {
      await changePassword(current, next);
      toast.success("Password changed. Other sessions were signed out.");
      setCurrent("");
      setNext("");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Couldn't change the password.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl px-4 pb-16 pt-8 md:px-6">
      <h1 className="text-2xl font-black tracking-tight text-foreground md:text-3xl">Settings</h1>
      <p className="mt-1 text-sm text-muted-foreground">
        {user
          ? "Preferences sync to your account."
          : "Guest preferences are stored in this browser. Sign in to sync them."}
      </p>

      {/* Recommendation preferences */}
      <section aria-labelledby="rec-prefs" className="mt-8 rounded-2xl border border-border bg-card p-5 md:p-6">
        <h2 id="rec-prefs" className="flex items-center gap-2 text-lg font-bold text-foreground">
          <Sparkles className="size-5 text-primary" aria-hidden />
          Recommendation preferences
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Tune the rules-based engine that powers “Recommended for You”.
        </p>

        <div className="mt-6">
          <h3 className="mb-2 text-sm font-semibold text-foreground">Favorite genres</h3>
          <div className="flex flex-wrap gap-2" role="group" aria-label="Favorite genres">
            {GENRES.map((genre) => (
              <button
                key={genre}
                type="button"
                aria-pressed={prefs.favoriteGenres.includes(genre)}
                onClick={() => toggleGenreList("favoriteGenres", genre)}
                className={cn(
                  "rounded-full border px-3 py-1 text-xs font-medium transition-colors",
                  prefs.favoriteGenres.includes(genre)
                    ? "border-primary/60 bg-primary/20 text-primary"
                    : "border-border bg-card text-muted-foreground hover:text-foreground",
                )}
              >
                {genre}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-6">
          <h3 className="mb-2 text-sm font-semibold text-foreground">Excluded genres</h3>
          <p className="mb-2 text-xs text-muted-foreground">Never recommend these.</p>
          <div className="flex flex-wrap gap-2" role="group" aria-label="Excluded genres">
            {GENRES.map((genre) => (
              <button
                key={genre}
                type="button"
                aria-pressed={prefs.excludedGenres.includes(genre)}
                onClick={() => toggleGenreList("excludedGenres", genre)}
                className={cn(
                  "rounded-full border px-3 py-1 text-xs font-medium transition-colors",
                  prefs.excludedGenres.includes(genre)
                    ? "border-rose-500/60 bg-rose-500/15 text-rose-300"
                    : "border-border bg-card text-muted-foreground hover:text-foreground",
                )}
              >
                {genre}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-6 grid gap-6 sm:grid-cols-2">
          <div>
            <h3 className="mb-2 text-sm font-semibold text-foreground">Preferred language</h3>
            <Select
              value={prefs.preferredLanguage || "any"}
              onValueChange={(v) => setPrefs({ preferredLanguage: v === "any" ? "" : v })}
            >
              <SelectTrigger className="rounded-xl" aria-label="Preferred language">
                <SelectValue placeholder="Any language" />
              </SelectTrigger>
              <SelectContent className="max-h-72">
                <SelectItem value="any">Any language</SelectItem>
                {LANGUAGES.map((lang) => (
                  <SelectItem key={lang} value={lang}>{lang}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div>
            <div className="mb-2 flex items-center justify-between">
              <h3 className="text-sm font-semibold text-foreground">Minimum rating</h3>
              <span className="text-sm font-bold text-primary">
                {prefs.minRating > 0 ? prefs.minRating.toFixed(1) : "Any"}
              </span>
            </div>
            <Slider
              value={[prefs.minRating]}
              min={0}
              max={9.5}
              step={0.5}
              onValueChange={([v]) => setPrefs({ minRating: v })}
              aria-label="Minimum rating for recommendations"
            />
          </div>
        </div>

        <label className="mt-6 flex items-center justify-between gap-3 rounded-xl border border-border px-4 py-3">
          <span className="text-sm">
            Only completed shows
            <span className="block text-xs text-muted-foreground">
              Recommend series that have finished airing (no cliffhanger risk).
            </span>
          </span>
          <Switch
            checked={prefs.onlyCompleted}
            onCheckedChange={(v) => setPrefs({ onlyCompleted: v })}
            aria-label="Only recommend completed shows"
          />
        </label>
      </section>

      {/* Notifications */}
      <section aria-labelledby="notif-prefs" className="mt-6 rounded-2xl border border-border bg-card p-5 md:p-6">
        <h2 id="notif-prefs" className="flex items-center gap-2 text-lg font-bold text-foreground">
          <Bell className="size-5 text-primary" aria-hidden />
          Notifications
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">
          In-app alerts appear on the bell in the header. Browser push and email
          delivery need server configuration in production.
        </p>

        <div className="mt-5 space-y-3">
          <label className="flex items-center justify-between gap-3 rounded-xl border border-border px-4 py-3">
            <span className="text-sm">
              New episode alerts
              <span className="block text-xs text-muted-foreground">
                When a watchlist show airs a new episode today.
              </span>
            </span>
            <Switch
              checked={prefs.notifications.newEpisodes}
              onCheckedChange={(v) => setPrefs({ notifications: { ...prefs.notifications, newEpisodes: v } })}
              aria-label="New episode alerts"
            />
          </label>
          <label className="flex items-center justify-between gap-3 rounded-xl border border-border px-4 py-3">
            <span className="text-sm">
              Premiere reminders
              <span className="block text-xs text-muted-foreground">
                Season premieres of shows you track.
              </span>
            </span>
            <Switch
              checked={prefs.notifications.premieres}
              onCheckedChange={(v) => setPrefs({ notifications: { ...prefs.notifications, premieres: v } })}
              aria-label="Premiere reminders"
            />
          </label>
          <label className="flex items-center justify-between gap-3 rounded-xl border border-border px-4 py-3">
            <span className="text-sm">
              Email preferences
              <span className="block text-xs text-muted-foreground">
                Stored now; email sending requires a provider in production.
              </span>
            </span>
            <Switch
              checked={prefs.notifications.email}
              onCheckedChange={(v) => setPrefs({ notifications: { ...prefs.notifications, email: v } })}
              aria-label="Email notifications preference"
            />
          </label>
        </div>
      </section>

      {/* Integrations: Jellyfin streaming source (all visitors — status is
          public, management needs an account) + TVMaze Premium account +
          calendar feed (signed-in only) */}
      <JellyfinCard />
      {user ? (
        <>
          <TvmazeSyncCard />
          <CalendarFeedCard />
        </>
      ) : null}

      {/* Account security */}
      {user ? (
        <section aria-labelledby="security" className="mt-6 rounded-2xl border border-border bg-card p-5 md:p-6">
          <h2 id="security" className="flex items-center gap-2 text-lg font-bold text-foreground">
            <KeyRound className="size-5 text-primary" aria-hidden />
            Change password
          </h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="cur-pw">Current password</Label>
              <Input
                id="cur-pw"
                type="password"
                autoComplete="current-password"
                value={current}
                onChange={(e) => setCurrent(e.target.value)}
                className="rounded-xl"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="new-pw">New password</Label>
              <Input
                id="new-pw"
                type="password"
                autoComplete="new-password"
                value={next}
                onChange={(e) => setNext(e.target.value)}
                className="rounded-xl"
                placeholder="8+ characters"
              />
            </div>
          </div>
          <Button
            onClick={changePasswordSubmit}
            disabled={busy || !current || next.length < 8}
            className="mt-4 rounded-xl"
          >
            {busy ? "Updating…" : "Update password"}
          </Button>
        </section>
      ) : (
        <section className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-dashed border-border bg-card/60 p-5">
          <p className="flex items-center gap-2 text-sm text-muted-foreground">
            <SlidersHorizontal className="size-4" aria-hidden />
            Want these settings and your watchlist on every device?
          </p>
          <Button asChild className="rounded-xl">
            <a href={hashHref("/auth")}>Create an account</a>
          </Button>
        </section>
      )}
    </div>
  );
}
