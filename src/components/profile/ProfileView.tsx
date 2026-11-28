"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { Bookmark, Heart, ListVideo, PenLine, Star, UserPlus, UserRound } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { PosterImage } from "@/components/show/PosterImage";
import { RatingStars } from "@/components/show/RatingStars";
import { EmptyState, ErrorState } from "@/components/feedback/StateViews";
import { ListSkeleton } from "@/components/feedback/Skeletons";
import { apiGet, apiGetResult, apiPatch, apiPost } from "@/api/httpClient";
import { ENDPOINTS } from "@/api/endpoints";
import { useAuth } from "@/context/AuthContext";
import { useWatchlist } from "@/context/WatchlistContext";
import { hashHref } from "@/hooks/useHashRoute";
import { useDocumentTitle } from "@/hooks/useDocumentTitle";
import { useFetch } from "@/hooks/useFetch";
import { useCatalogue } from "@/hooks/useCatalogue";
import { WATCH_STATUS_MAP } from "@/lib/constants";
import type { ReviewWithMeta, ShowListDto } from "@/lib/types";
import { initials, timeAgo } from "@/utils/format";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

/**
 * Own profile: identity, stats, watchlist preview, reviews, lists.
 * Public profile for other users is rendered by <PublicProfileView/>.
 */
export function ProfileView() {
  useDocumentTitle("Profile");
  const { user, loading: authLoading } = useAuth();
  const { entries } = useWatchlist();
  const [editing, setEditing] = useState(false);
  const [username, setUsername] = useState("");
  const [bio, setBio] = useState("");
  const [avatarUrl, setAvatarUrl] = useState("");
  const [isPublic, setIsPublic] = useState(true);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (user) {
      setUsername(user.username);
      setBio(user.bio);
      setAvatarUrl(user.avatarUrl);
      setIsPublic(user.isPublic);
    }
  }, [user?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  const { data: myReviews, refetch: refetchReviews } = useFetch(
    useCallback(
      (signal: AbortSignal) =>
        user
          ? apiGetResult<{ reviews: ReviewWithMeta[] }>(`${ENDPOINTS.reviews}?userId=${user.id}`, { signal })
          : Promise.resolve({ data: { reviews: [] }, offline: false }),
      [user?.id],
    ),
    [user?.id],
  );

  const { data: myLists, refetch: refetchLists } = useFetch(
    useCallback(
      (signal: AbortSignal) =>
        user
          ? apiGetResult<{ lists: ShowListDto[] }>(`${ENDPOINTS.lists}?mine=1`, { signal })
          : Promise.resolve({ data: { lists: [] }, offline: false }),
      [user?.id],
    ),
    [user?.id],
  );

  // Hydrate show names for reviews from the cached catalogue + watchlist.
  const { data: namePool } = useCatalogue(1);
  const showNames = useMemo(() => {
    const map = new Map<number, string>();
    for (const s of namePool ?? []) map.set(s.id, s.name);
    for (const e of entries) map.set(e.showId, e.show.name);
    return map;
  }, [namePool, entries]);
  const showName = (id: number) => showNames.get(id) ?? `Show #${id}`;

  const stats = useMemo(() => {
    const map = new Map<string, number>();
    for (const e of entries) map.set(e.status, (map.get(e.status) ?? 0) + 1);
    const rated = entries.filter((e) => e.rating !== null).length;
    return { map, rated, total: entries.length };
  }, [entries]);

  if (authLoading) return <ListSkeleton rows={3} className="mx-auto max-w-4xl px-4 py-10 md:px-6" />;

  if (!user) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 md:px-6">
        <EmptyState
          title="You're browsing as a guest"
          description="Create a free account to unlock cloud sync, a public profile, reviews, lists, and the activity feed."
          icon={<UserRound className="size-6" aria-hidden />}
          action={
            <Button asChild className="rounded-xl">
              <a href={hashHref("/auth")}>Sign in / Create account</a>
            </Button>
          }
        />
      </div>
    );
  }

  const save = async () => {
    setBusy(true);
    try {
      await apiPatch(ENDPOINTS.profile, { username, bio, avatarUrl, isPublic });
      toast.success("Profile updated");
      setEditing(false);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Couldn't save the profile.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mx-auto max-w-5xl px-4 pb-16 pt-8 md:px-6">
      {/* Identity card */}
      <section className="flex flex-col gap-6 rounded-3xl border border-border bg-card p-6 sm:flex-row sm:items-center md:p-8">
        <Avatar className="size-20 border-2 border-primary/40 md:size-24">
          {user.avatarUrl ? <AvatarImage src={user.avatarUrl} alt={user.username} /> : null}
          <AvatarFallback className="bg-primary/20 text-2xl font-black text-primary">
            {initials(user.username)}
          </AvatarFallback>
        </Avatar>

        <div className="min-w-0 flex-1">
          <h1 className="text-2xl font-black tracking-tight text-foreground md:text-3xl">
            {user.username}
          </h1>
          <p className="mt-0.5 text-sm text-muted-foreground">
            {user.email} · member since {new Date(user.createdAt).toLocaleDateString("en-US", { month: "long", year: "numeric" })}
          </p>
          {user.bio ? (
            <p className="mt-2 max-w-xl text-sm leading-relaxed text-foreground/85">{user.bio}</p>
          ) : null}
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <Badge variant={user.isPublic ? "outline" : "secondary"} className="gap-1.5">
              <span className={cn("size-1.5 rounded-full", user.isPublic ? "bg-emerald-400" : "bg-amber-400")} aria-hidden />
              {user.isPublic ? "Public profile" : "Private profile"}
            </Badge>
            <Badge variant="outline" className="gap-1.5">
              <UserPlus className="size-3" aria-hidden /> profile visibility
            </Badge>
          </div>
        </div>

        <Button
          variant={editing ? "outline" : "default"}
          onClick={() => setEditing((v) => !v)}
          className="shrink-0 gap-2 rounded-xl"
        >
          <PenLine className="size-4" aria-hidden />
          {editing ? "Cancel" : "Edit profile"}
        </Button>
      </section>

      {editing ? (
        <section aria-label="Edit profile" className="mt-6 space-y-4 rounded-2xl border border-border bg-card p-5 md:p-6">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="pf-username">Username</Label>
              <Input
                id="pf-username"
                value={username}
                onChange={(e) => setUsername(e.target.value.toLowerCase())}
                className="rounded-xl"
                maxLength={20}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="pf-avatar">Avatar URL (https://)</Label>
              <Input
                id="pf-avatar"
                value={avatarUrl}
                onChange={(e) => setAvatarUrl(e.target.value)}
                placeholder="https://example.com/me.png"
                className="rounded-xl"
              />
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="pf-bio">Bio</Label>
            <Textarea
              id="pf-bio"
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              rows={3}
              maxLength={500}
              className="rounded-xl"
              placeholder="A line or two about your taste in TV…"
            />
          </div>
          <label className="flex items-center justify-between gap-3 rounded-xl border border-border px-4 py-3">
            <span className="text-sm">
              Public profile
              <span className="block text-xs text-muted-foreground">
                Others can follow you and see your reviews and public lists.
              </span>
            </span>
            <Switch checked={isPublic} onCheckedChange={setIsPublic} aria-label="Toggle public profile" />
          </label>
          <Button onClick={save} disabled={busy} className="rounded-xl">
            {busy ? "Saving…" : "Save changes"}
          </Button>
        </section>
      ) : null}

      {/* Stats */}
      <section aria-label="Your stats" className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        <StatCard icon={<Bookmark className="size-4" aria-hidden />} label="Tracked" value={stats.total} />
        <StatCard icon={<Star className="size-4" aria-hidden />} label="Rated" value={stats.rated} />
        <StatCard icon={<ListVideo className="size-4" aria-hidden />} label="Lists" value={myLists?.lists.length ?? 0} />
        <StatCard icon={<PenLine className="size-4" aria-hidden />} label="Reviews" value={myReviews?.reviews.length ?? 0} />
        <StatCard
          icon={<Heart className="size-4" aria-hidden />}
          label="Watching"
          value={stats.map.get("watching") ?? 0}
        />
      </section>

      {/* Watchlist preview */}
      <section aria-labelledby="pw-heading" className="mt-10">
        <h2 id="pw-heading" className="mb-4 text-lg font-bold text-foreground">Watchlist snapshot</h2>
        {entries.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            Nothing tracked yet — add shows from <a className="text-primary hover:underline" href={hashHref("/browse")}>Browse</a>.
          </p>
        ) : (
          <div className="no-scrollbar flex gap-3 overflow-x-auto pb-2">
            {entries.slice(0, 10).map((entry) => (
              <a
                key={entry.showId}
                href={hashHref(`/show/${entry.showId}`)}
                className="w-28 shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-xl"
              >
                <div className="overflow-hidden rounded-xl border border-border/70">
                  <PosterImage src={entry.show.image} alt={entry.show.name} className="aspect-[2/3] w-full object-cover" />
                </div>
                <p className="mt-1.5 truncate text-xs font-medium text-foreground">{entry.show.name}</p>
                <p className="truncate text-[10px] text-muted-foreground">
                  {WATCH_STATUS_MAP[entry.status]?.label}
                </p>
              </a>
            ))}
          </div>
        )}
      </section>

      {/* Reviews + lists */}
      <div className="mt-10 grid gap-8 lg:grid-cols-2">
        <section aria-labelledby="pr-heading">
          <h2 id="pr-heading" className="mb-4 text-lg font-bold text-foreground">Your reviews</h2>
          {myReviews?.reviews.length ? (
            <ul className="space-y-3">
              {myReviews.reviews.slice(0, 5).map((review) => (
                <li key={review.id} className="rounded-xl border border-border bg-card p-4">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-sm font-semibold text-foreground">
                      <a href={hashHref(`/show/${review.showId}`)} className="hover:text-primary">
                        {showName(review.showId)}
                      </a>
                    </p>
                    <RatingStars value={review.rating} size="sm" />
                  </div>
                  <p className="mt-1.5 line-clamp-2 text-sm text-muted-foreground">{review.text}</p>
                  <p className="mt-1.5 text-xs text-muted-foreground/70">
                    {timeAgo(review.createdAt)} · {review.likeCount} likes
                  </p>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-muted-foreground">No reviews yet — share your takes on any show page.</p>
          )}
        </section>

        <section aria-labelledby="pl-heading">
          <h2 id="pl-heading" className="mb-4 text-lg font-bold text-foreground">Your lists</h2>
          {myLists?.lists.length ? (
            <ul className="space-y-3">
              {myLists.lists.slice(0, 5).map((list) => (
                <li key={list.id}>
                  <a
                    href={hashHref(`/list/${list.id}`)}
                    className="flex items-center justify-between gap-3 rounded-xl border border-border bg-card p-4 transition-colors hover:border-primary/40"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-foreground">{list.title}</p>
                      <p className="truncate text-xs text-muted-foreground">
                        {list.itemCount} shows · {list.isPublic ? "public" : "private"}
                      </p>
                    </div>
                    <ListVideo className="size-4 shrink-0 text-muted-foreground" aria-hidden />
                  </a>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-muted-foreground">
              No lists yet — curate collections from the{" "}
              <a className="text-primary hover:underline" href={hashHref("/lists")}>Lists page</a>.
            </p>
          )}
        </section>
      </div>
      <p className="sr-only">Reviews and lists refresh automatically.</p>
    </div>
  );
}

function StatCard({ icon, label, value }: { icon: React.ReactNode; label: string; value: number }) {
  return (
    <div className="rounded-2xl border border-border bg-card p-4">
      <p className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
        <span className="text-primary">{icon}</span>
        {label}
      </p>
      <p className="mt-1.5 text-2xl font-black text-foreground">{value.toLocaleString()}</p>
    </div>
  );
}

/* ---------------- Public profile (other users) ---------------- */

interface PublicUserDto {
  id: string;
  username: string;
  bio: string;
  avatarUrl: string;
  isPublic: boolean;
  createdAt: string;
  followers: number;
  reviews: number;
  publicLists: number;
  followedByMe: boolean;
}

export function PublicProfileView({ userId }: { userId: string }) {
  useDocumentTitle("Profile");
  const { user: me } = useAuth();

  const { data, loading, error, refetch } = useFetch(
    useCallback(
      (signal: AbortSignal) =>
        apiGetResult<{ user: PublicUserDto | null }>(`${ENDPOINTS.users}?id=${encodeURIComponent(userId)}`, { signal }),
      [userId],
    ),
    [userId],
  );

  const [localProfile, setLocalProfile] = useState<PublicUserDto | null>(null);
  const [followBusy, setFollowBusy] = useState(false);
  const profile = localProfile ?? data?.user ?? null;

  const { data: userReviews } = useFetch(
    useCallback(
      (signal: AbortSignal) =>
        profile
          ? apiGetResult<{ reviews: ReviewWithMeta[] }>(`${ENDPOINTS.reviews}?userId=${profile.id}`, { signal })
          : Promise.resolve({ data: { reviews: [] }, offline: false }),
      [profile?.id],
    ),
    [profile?.id],
  );

  // Hydrate show names for the review list.
  const { data: namePool } = useCatalogue(1);
  const showName = (id: number) => namePool?.find((s) => s.id === id)?.name ?? `Show #${id}`;

  const toggleFollow = async () => {
    if (!profile) return;
    setFollowBusy(true);
    try {
      const res = await apiPost<{ following: boolean }>(ENDPOINTS.follows, { userId: profile.id });
      setLocalProfile({ ...profile, followedByMe: res.following, followers: profile.followers + (res.following ? 1 : -1) });
      toast.success(res.following ? `Following ${profile.username}` : `Unfollowed ${profile.username}`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Couldn't toggle follow.");
    } finally {
      setFollowBusy(false);
    }
  };

  if (loading) return <ListSkeleton rows={4} className="mx-auto max-w-4xl px-4 py-10 md:px-6" />;
  if (error) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 md:px-6">
        <ErrorState description={error} onRetry={refetch} />
      </div>
    );
  }
  if (!profile) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 md:px-6">
        <EmptyState
          title="Profile not found"
          description="This user doesn't exist or their profile is private."
          icon={<UserRound className="size-6" aria-hidden />}
        />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl px-4 pb-16 pt-8 md:px-6">
      <section className="flex flex-col gap-6 rounded-3xl border border-border bg-card p-6 sm:flex-row sm:items-center md:p-8">
        <Avatar className="size-20 border-2 border-primary/40">
          {profile.avatarUrl ? <AvatarImage src={profile.avatarUrl} alt={profile.username} /> : null}
          <AvatarFallback className="bg-primary/20 text-2xl font-black text-primary">
            {initials(profile.username)}
          </AvatarFallback>
        </Avatar>
        <div className="min-w-0 flex-1">
          <h1 className="text-2xl font-black tracking-tight text-foreground md:text-3xl">{profile.username}</h1>
          {profile.bio ? <p className="mt-2 max-w-xl text-sm text-foreground/85">{profile.bio}</p> : null}
          <div className="mt-3 flex flex-wrap gap-4 text-sm text-muted-foreground">
            <span><strong className="text-foreground">{profile.followers}</strong> followers</span>
            <span><strong className="text-foreground">{profile.reviews}</strong> reviews</span>
            <span><strong className="text-foreground">{profile.publicLists}</strong> public lists</span>
          </div>
        </div>
        {me && me.id !== profile.id ? (
          <Button
            onClick={toggleFollow}
            disabled={followBusy}
            variant={profile.followedByMe ? "outline" : "default"}
            className="shrink-0 gap-2 rounded-xl"
          >
            <UserPlus className="size-4" aria-hidden />
            {profile.followedByMe ? "Following" : "Follow"}
          </Button>
        ) : null}
      </section>

      <section aria-labelledby="pu-reviews" className="mt-10">
        <h2 id="pu-reviews" className="mb-4 text-lg font-bold text-foreground">Recent reviews</h2>
        {userReviews?.reviews.length ? (
          <ul className="space-y-3">
            {userReviews.reviews.slice(0, 10).map((review) => (
              <li key={review.id} className="rounded-xl border border-border bg-card p-4">
                <div className="flex items-center justify-between gap-2">
                  <a href={hashHref(`/show/${review.showId}`)} className="text-sm font-semibold text-foreground hover:text-primary">
                    {showName(review.showId)}
                  </a>
                  <RatingStars value={review.rating} size="sm" />
                </div>
                <p className="mt-1.5 line-clamp-3 text-sm text-muted-foreground">{review.text}</p>
                <p className="mt-1.5 text-xs text-muted-foreground/70">{timeAgo(review.createdAt)}</p>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-muted-foreground">No public reviews yet.</p>
        )}
      </section>
    </div>
  );
}
