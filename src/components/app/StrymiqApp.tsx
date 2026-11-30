"use client";

import { useEffect } from "react";
import { Ghost } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { HomeView } from "@/components/home/HomeView";
import { BrowseView } from "@/components/browse/BrowseView";
import { SearchView } from "@/components/search/SearchView";
import { ShowDetailsView } from "@/components/details/ShowDetailsView";
import { WatchlistView } from "@/components/watchlist/WatchlistView";
import { AuthView } from "@/components/auth/AuthView";
import { ProfileView, PublicProfileView } from "@/components/profile/ProfileView";
import { SettingsView } from "@/components/profile/SettingsView";
import { ListsView, ListDetailView } from "@/components/social/ListsView";
import { ActivityFeedView } from "@/components/social/ActivityFeed";
import { MoviesView } from "@/components/movies/MoviesView";
import { MovieDetailsView } from "@/components/movies/MovieDetailsView";
import { WatchMovieView } from "@/components/player/WatchMovieView";
import { UniverseExplorerView } from "@/components/universe/UniverseExplorerView";
import { UniverseMapView } from "@/components/universe/UniverseMapView";
import { useHashRoute, hashHref } from "@/hooks/useHashRoute";
import { AuthProvider } from "@/context/AuthContext";
import { PrefsProvider } from "@/context/PrefsContext";
import { WatchlistProvider } from "@/context/WatchlistContext";

export function StrymiqApp() {
  const route = useHashRoute();

  // Scroll to top on view changes (not on filter-only query updates).
  const viewKey = `/${route.segments.join("/")}`;
  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [viewKey]);

  const [first, second, third] = route.segments;

  let view: React.ReactNode;
  switch (first) {
    case undefined:
      view = <HomeView />;
      break;
    case "browse":
      view = <BrowseView />;
      break;
    case "search":
      view = <SearchView />;
      break;
    case "show":
      view = <IdRoute param={second} label="show">{(id) => <ShowDetailsView showId={id} />}</IdRoute>;
      break;
    case "movies":
      view = <MoviesView />;
      break;
    case "movie":
      view = second ? (
        <StringIdRoute param={second} label="movie">
          {(id) => <MovieDetailsView movieId={id} />}
        </StringIdRoute>
      ) : (
        <NotFoundView path={viewKey} />
      );
      break;
    case "watch":
      view =
        second === "movie" ? (
          third ? (
            <StringIdRoute param={third} label="movie">
              {(id) => <WatchMovieView mediaId={id} />}
            </StringIdRoute>
          ) : (
            <NotFoundView path={viewKey} />
          )
        ) : (
          <NotFoundView path={viewKey} />
        );
      break;
    case "watchlist":
      view = <WatchlistView />;
      break;
    case "universe":
      view = second ? (
        UNIVERSE_SLUG_PATTERN.test(second) ? (
          <UniverseMapView slug={second} />
        ) : (
          <NotFoundView path={viewKey} />
        )
      ) : (
        <UniverseExplorerView />
      );
      break;
    case "auth":
      view = <AuthView />;
      break;
    case "profile":
      view = <ProfileView />;
      break;
    case "settings":
      view = <SettingsView />;
      break;
    case "user":
      view = second ? <PublicProfileView userId={second} /> : <NotFoundView path={viewKey} />;
      break;
    case "lists":
      view = <ListsView />;
      break;
    case "list":
      view = second ? <ListDetailView listId={second} /> : <NotFoundView path={viewKey} />;
      break;
    case "activity":
      view = <ActivityFeedView />;
      break;
    default:
      view = <NotFoundView path={viewKey} />;
  }

  return (
    <AuthProvider>
      <PrefsProvider>
        <WatchlistProvider>
          <div className="flex min-h-screen flex-col">
            <a
              href="#main-content"
              className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-[100] focus:rounded-lg focus:bg-primary focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-primary-foreground"
            >
              Skip to content
            </a>
            <Header />
            <main id="main-content" className="flex-1">
              {view}
            </main>
            <Footer />
          </div>
        </WatchlistProvider>
      </PrefsProvider>
    </AuthProvider>
  );
}

/** Guards :id hash routes with a clean 404 for malformed ids. */
function IdRoute({
  param,
  label,
  children,
}: {
  param: string | undefined;
  label: string;
  children: (id: number) => React.ReactNode;
}) {
  const id = Number(param);
  if (!Number.isInteger(id) || id <= 0) {
    return <NotFoundView path={`/${label}/${param ?? ""}`} />;
  }
  return children(id);
}

/** Guards string (cuid) :id hash routes — movies, playback media, lists. */
const STRING_ID_PATTERN = /^[A-Za-z0-9_-]{8,64}$/;
/** Universe slugs are short kebab-case keys (e.g. "mcu"). */
const UNIVERSE_SLUG_PATTERN = /^[a-z0-9-]{1,64}$/;
function StringIdRoute({
  param,
  label,
  children,
}: {
  param: string | undefined;
  label: string;
  children: (id: string) => React.ReactNode;
}) {
  if (!param || !STRING_ID_PATTERN.test(param)) {
    return <NotFoundView path={`/${label}/${param ?? ""}`} />;
  }
  return children(param);
}

function NotFoundView({ path }: { path: string }) {
  return (
    <div className="mx-auto flex max-w-2xl flex-col items-center px-4 py-24 text-center md:px-6">
      <div className="flex size-20 items-center justify-center rounded-3xl border border-border bg-card">
        <Ghost className="size-10 text-primary" aria-hidden />
      </div>
      <h1 className="mt-6 text-3xl font-black tracking-tight text-foreground">404 — Lost episode</h1>
      <p className="mt-3 max-w-md text-sm leading-relaxed text-muted-foreground">
        There&apos;s nothing at{" "}
        <code className="rounded bg-muted px-1.5 py-0.5 text-xs text-foreground">{path}</code>. The
        page may have been moved, or the link was mistyped.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Button asChild className="rounded-xl">
          <a href={hashHref("/")}>Back to Home</a>
        </Button>
        <Button asChild variant="outline" className="rounded-xl">
          <a href={hashHref("/browse")}>Browse shows</a>
        </Button>
        <Button asChild variant="outline" className="rounded-xl">
          <a href={hashHref("/movies")}>Browse movies</a>
        </Button>
      </div>
    </div>
  );
}
