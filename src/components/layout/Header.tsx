"use client";

import { useEffect, useState } from "react";
import { useTheme } from "next-themes";
import {
  Bookmark,
  Clapperboard,
  Compass,
  Heart,
  Home,
  LogIn,
  LogOut,
  Menu,
  Moon,
  Orbit,
  Search,
  Settings,
  Sun,
  User,
  Users,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { SearchBar } from "@/components/search/SearchBar";
import { NotificationBell } from "@/components/notifications/NotificationCenter";
import { hashHref, navigate, useHashRoute } from "@/hooks/useHashRoute";
import { useAuth } from "@/context/AuthContext";
import { initials } from "@/utils/format";
import { cn } from "@/lib/utils";

const NAV_ITEMS = [
  { label: "Home", href: "/", icon: Home },
  { label: "Browse", href: "/browse", icon: Compass },
  { label: "Movies", href: "/movies", icon: Clapperboard },
  { label: "Universe", href: "/universe", icon: Orbit },
  { label: "Watchlist", href: "/watchlist", icon: Bookmark },
  { label: "Lists", href: "/lists", icon: Heart },
  { label: "Activity", href: "/activity", icon: Users },
];

function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  return (
    <Button
      variant="ghost"
      size="icon"
      aria-label="Toggle color theme"
      className="size-10 rounded-xl text-muted-foreground hover:text-foreground"
      onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
    >
      {mounted && resolvedTheme === "dark" ? (
        <Sun className="size-5" aria-hidden />
      ) : (
        <Moon className="size-5" aria-hidden />
      )}
    </Button>
  );
}

/** Sticky app header with nav, live search, theme, notifications, profile. */
export function Header() {
  const route = useHashRoute();
  const { user, signOut } = useAuth();
  const [scrolled, setScrolled] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const isActive = (href: string) => {
    const current = `/${route.segments.join("/")}`;
    if (href === "/") return current === "/" || current === "";
    return current === href || current.startsWith(`${href}/`);
  };

  const nav = (to: string) => {
    setMobileNavOpen(false);
    navigate(to);
  };

  return (
    <header
      className={cn(
        "sticky top-0 z-50 w-full border-b bg-background/85 backdrop-blur-xl transition-colors",
        scrolled ? "border-border" : "border-transparent",
      )}
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-3 px-4 md:gap-5 md:px-6">
        {/* Logo */}
        <a
          href={hashHref("/")}
          onClick={(e) => {
            e.preventDefault();
            nav("/");
          }}
          className="flex shrink-0 items-center gap-2.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-lg"
          aria-label="Strymiq home"
        >
          <img src="/logo-wordmark.svg" alt="Strymiq" className="h-7 w-auto sm:h-8" />
        </a>

        {/* Desktop nav */}
        <nav aria-label="Primary" className="hidden items-center gap-1 lg:flex">
          {NAV_ITEMS.map((item) => (
            <a
              key={item.href}
              href={hashHref(item.href)}
              onClick={(e) => {
                e.preventDefault();
                nav(item.href);
              }}
              aria-current={isActive(item.href) ? "page" : undefined}
              className={cn(
                "rounded-lg px-3 py-2 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                isActive(item.href)
                  ? "text-primary"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="flex-1" />

        {/* Desktop search */}
        <SearchBar className="hidden md:block" />

        {/* Mobile search shortcut */}
        <Button
          variant="ghost"
          size="icon"
          aria-label="Search"
          className="size-10 rounded-xl text-muted-foreground hover:text-foreground md:hidden"
          onClick={() => nav("/search")}
        >
          <Search className="size-5" aria-hidden />
        </Button>

        <ThemeToggle />
        <NotificationBell />

        {/* Profile */}
        {user ? (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button
                type="button"
                aria-label="Account menu"
                className="ml-1 rounded-full outline-none ring-ring focus-visible:ring-2"
              >
                <Avatar className="size-9 border border-border">
                  {user.avatarUrl ? (
                    <AvatarImage src={user.avatarUrl} alt={user.username} />
                  ) : null}
                  <AvatarFallback className="bg-primary/20 text-sm font-bold text-primary">
                    {initials(user.username)}
                  </AvatarFallback>
                </Avatar>
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56">
              <DropdownMenuLabel className="font-normal">
                <p className="truncate text-sm font-semibold text-foreground">{user.username}</p>
                <p className="truncate text-xs text-muted-foreground">{user.email}</p>
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => nav("/profile")}>
                <User className="size-4" aria-hidden /> Profile
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => nav("/watchlist")}>
                <Bookmark className="size-4" aria-hidden /> Watchlist
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => nav("/settings")}>
                <Settings className="size-4" aria-hidden /> Settings
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                variant="destructive"
                onClick={async () => {
                  await signOut();
                  nav("/");
                }}
              >
                <LogOut className="size-4" aria-hidden /> Sign out
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        ) : (
          <Button
            size="sm"
            className="hidden gap-2 rounded-xl sm:inline-flex"
            onClick={() => nav("/auth")}
          >
            <LogIn className="size-4" aria-hidden />
            Sign in
          </Button>
        )}

        {/* Mobile nav */}
        <Sheet open={mobileNavOpen} onOpenChange={setMobileNavOpen}>
          <SheetTrigger asChild>
            <Button
              variant="ghost"
              size="icon"
              aria-label="Open navigation menu"
              className="size-10 rounded-xl text-muted-foreground hover:text-foreground lg:hidden"
            >
              <Menu className="size-5" aria-hidden />
            </Button>
          </SheetTrigger>
          <SheetContent side="left" className="w-72 p-0">
            <div className="flex items-center gap-2.5 border-b border-border px-5 py-4">
              <SheetTitle className="flex items-center">
                <img src="/logo-wordmark.svg" alt="Strymiq" className="h-6 w-auto" />
              </SheetTitle>
            </div>
            <nav aria-label="Mobile" className="flex flex-col gap-1 p-3">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                return (
                  <a
                    key={item.href}
                    href={hashHref(item.href)}
                    onClick={(e) => {
                      e.preventDefault();
                      nav(item.href);
                    }}
                    aria-current={isActive(item.href) ? "page" : undefined}
                    className={cn(
                      "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors",
                      isActive(item.href)
                        ? "bg-primary/15 text-primary"
                        : "text-muted-foreground hover:bg-accent hover:text-foreground",
                    )}
                  >
                    <Icon className="size-4.5" aria-hidden />
                    {item.label}
                  </a>
                );
              })}
              {user ? (
                <a
                  href={hashHref("/profile")}
                  onClick={(e) => {
                    e.preventDefault();
                    nav("/profile");
                  }}
                  className={cn(
                    "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors",
                    isActive("/profile")
                      ? "bg-primary/15 text-primary"
                      : "text-muted-foreground hover:bg-accent hover:text-foreground",
                  )}
                >
                  <User className="size-4.5" aria-hidden /> Profile
                </a>
              ) : (
                <a
                  href={hashHref("/auth")}
                  onClick={(e) => {
                    e.preventDefault();
                    nav("/auth");
                  }}
                  className="flex items-center gap-3 rounded-xl bg-primary px-3 py-2.5 text-sm font-semibold text-primary-foreground"
                >
                  <LogIn className="size-4.5" aria-hidden /> Sign in / Create account
                </a>
              )}
            </nav>
            <div className="px-5 pb-6 pt-2 text-xs text-muted-foreground">
              TV metadata &amp; images by{" "}
              <a
                href="https://www.tvmaze.com/api"
                target="_blank"
                rel="noopener noreferrer nofollow"
                className="text-primary hover:underline"
              >
                TVMaze
              </a>
              . Strymiq hosts no video.
            </div>
          </SheetContent>
        </Sheet>
      </div>
    </header>
  );
}
