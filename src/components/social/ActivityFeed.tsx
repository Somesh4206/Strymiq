"use client";

import { useCallback } from "react";
import { Activity, Heart, ListPlus, PenLine, UserPlus } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/feedback/StateViews";
import { ListSkeleton } from "@/components/feedback/Skeletons";
import { apiGetResult } from "@/api/httpClient";
import { ENDPOINTS } from "@/api/endpoints";
import { useAuth } from "@/context/AuthContext";
import { useDocumentTitle } from "@/hooks/useDocumentTitle";
import { useFetch } from "@/hooks/useFetch";
import { hashHref } from "@/hooks/useHashRoute";
import type { ActivityItem } from "@/lib/types";
import { initials, timeAgo } from "@/utils/format";
import { cn } from "@/lib/utils";

const KIND_META: Record<ActivityItem["kind"], { icon: typeof PenLine; tone: string; verb: string }> = {
  review: { icon: PenLine, tone: "bg-violet-500/15 text-violet-300", verb: "reviewed" },
  list_item: { icon: ListPlus, tone: "bg-emerald-500/15 text-emerald-300", verb: "added to" },
  list: { icon: ListPlus, tone: "bg-emerald-500/15 text-emerald-300", verb: "created" },
  follow: { icon: UserPlus, tone: "bg-sky-500/15 text-sky-300", verb: "followed" },
};

/** Activity feed: what the people you follow are reviewing, listing, watching. */
export function ActivityFeedView() {
  useDocumentTitle("Activity");
  const { user } = useAuth();
  const signedIn = user !== null;

  const { data, loading } = useFetch(
    useCallback(
      (signal: AbortSignal) =>
        signedIn
          ? apiGetResult<{ activity: ActivityItem[] }>(ENDPOINTS.activity, { signal })
          : Promise.resolve({ data: { activity: [] }, offline: false }),
      [signedIn],
    ),
    [signedIn],
  );

  if (!user) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 md:px-6">
        <EmptyState
          title="Sign in to see your feed"
          description="Follow reviewers and curators, and their activity will show up here."
          icon={<Activity className="size-6" aria-hidden />}
          action={
            <Button asChild className="rounded-xl">
              <a href={hashHref("/auth")}>Sign in</a>
            </Button>
          }
        />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl px-4 pb-16 pt-8 md:px-6">
      <h1 className="flex items-center gap-2.5 text-2xl font-black tracking-tight text-foreground md:text-3xl">
        <Activity className="size-7 text-primary" aria-hidden />
        Activity
      </h1>
      <p className="mt-1 text-sm text-muted-foreground">
        The latest from people you follow.
      </p>

      {loading ? (
        <ListSkeleton rows={5} className="mt-6" />
      ) : data?.activity.length ? (
        <ol className="mt-6 space-y-3">
          {data.activity.map((item) => {
            const meta = KIND_META[item.kind];
            const Icon = meta.icon;
            return (
              <li
                key={item.id}
                className="flex gap-4 rounded-2xl border border-border bg-card p-4 transition-colors hover:border-primary/30"
              >
                <a href={hashHref(`/user/${item.actorId}`)} className="shrink-0">
                  <Avatar className="size-10 border border-border">
                    {item.actorAvatar ? <AvatarImage src={item.actorAvatar} alt={item.actorName} /> : null}
                    <AvatarFallback className="bg-primary/20 text-sm font-bold text-primary">
                      {initials(item.actorName)}
                    </AvatarFallback>
                  </Avatar>
                </a>

                <div className="min-w-0 flex-1">
                  <p className="text-sm">
                    <a
                      href={hashHref(`/user/${item.actorId}`)}
                      className="font-semibold text-foreground hover:text-primary"
                    >
                      {item.actorName}
                    </a>{" "}
                    <span className="text-muted-foreground">{meta.verb}</span>{" "}
                    {item.kind === "review" && item.showId ? (
                      <a
                        href={hashHref(`/show/${item.showId}`)}
                        className="font-semibold text-primary hover:underline"
                      >
                        a show
                      </a>
                    ) : item.kind === "list_item" || item.kind === "list" ? (
                      item.listId ? (
                        <a href={hashHref(`/list/${item.listId}`)} className="font-semibold text-primary hover:underline">
                          {item.listTitle ?? "a list"}
                        </a>
                      ) : (
                        <span className="font-semibold text-foreground">a list</span>
                      )
                    ) : item.detail ? (
                      <span className="font-semibold text-foreground">{item.detail}</span>
                    ) : null}
                    {item.kind === "review" && item.detail ? (
                      <span className="ml-1.5 rounded-full bg-amber-500/15 px-2 py-0.5 text-xs font-bold text-amber-300">
                        ★ {item.detail}
                      </span>
                    ) : null}
                  </p>
                  <p className="mt-1 text-xs text-muted-foreground/70">{timeAgo(item.createdAt)}</p>
                </div>

                <span
                  className={cn(
                    "flex size-8 shrink-0 items-center justify-center rounded-lg",
                    meta.tone,
                  )}
                  aria-hidden
                >
                  <Icon className="size-4" />
                </span>
              </li>
            );
          })}
        </ol>
      ) : (
        <div className="mt-6">
          <EmptyState
            title="Nothing here yet"
            description="Follow some people from the Lists page and their reviews and curation will stream in here."
            icon={<Heart className="size-6" aria-hidden />}
            action={
              <Button asChild variant="outline" className="rounded-xl">
                <a href={hashHref("/lists")}>Find people to follow</a>
              </Button>
            }
          />
        </div>
      )}
    </div>
  );
}
