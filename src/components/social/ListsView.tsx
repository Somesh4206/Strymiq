"use client";

import { useCallback, useMemo, useState } from "react";
import { Heart, ListPlus, Plus, Search, Trash2, Users } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { PosterImage } from "@/components/show/PosterImage";
import { EmptyState } from "@/components/feedback/StateViews";
import { ListSkeleton } from "@/components/feedback/Skeletons";
import { apiGet, apiGetResult, apiPost } from "@/api/httpClient";
import { ENDPOINTS } from "@/api/endpoints";
import { searchShows } from "@/api/tvmaze";
import { useAuth } from "@/context/AuthContext";
import { useDebounce } from "@/hooks/useDebounce";
import { useDocumentTitle } from "@/hooks/useDocumentTitle";
import { useFetch } from "@/hooks/useFetch";
import { hashHref, navigate } from "@/hooks/useHashRoute";
import { useCatalogue } from "@/hooks/useCatalogue";
import type { ShowListDto, TvmazeShow } from "@/lib/types";
import { initials, timeAgo } from "@/utils/format";
import { toast } from "sonner";

/**
 * Lists hub: your curated lists + public lists from the community,
 * plus the people directory to find folks to follow.
 */
export function ListsView() {
  useDocumentTitle("Lists");
  const { user } = useAuth();
  const [createOpen, setCreateOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [isPublic, setIsPublic] = useState(true);
  const [busy, setBusy] = useState(false);

  const { data, loading, refetch } = useFetch(
    useCallback(
      (signal: AbortSignal) => apiGetResult<{ lists: ShowListDto[] }>(`${ENDPOINTS.lists}?public=1`, { signal }),
      [],
    ),
    [],
  );

  const { data: myLists } = useFetch(
    useCallback(
      (signal: AbortSignal) =>
        user
          ? apiGetResult<{ lists: ShowListDto[] }>(`${ENDPOINTS.lists}?mine=1`, { signal })
          : Promise.resolve({ data: { lists: [] }, offline: false }),
      [user?.id],
    ),
    [user?.id],
  );

  const create = async () => {
    setBusy(true);
    try {
      const res = await apiPost<{ listId: string }>(ENDPOINTS.lists, {
        action: "create",
        title,
        description,
        isPublic,
      });
      toast.success("List created");
      setCreateOpen(false);
      setTitle("");
      setDescription("");
      refetch();
      navigate(`/list/${res.listId}`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Couldn't create the list.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 pb-16 pt-8 md:px-6">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="flex items-center gap-2.5 text-2xl font-black tracking-tight text-foreground md:text-3xl">
            <Heart className="size-7 text-primary" aria-hidden />
            Curated lists
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Public collections built by the community — think “Best Sci-Fi to Binge”.
          </p>
        </div>
        {user ? (
          <Button onClick={() => setCreateOpen(true)} className="gap-2 rounded-xl">
            <Plus className="size-4" aria-hidden /> New list
          </Button>
        ) : (
          <Button asChild variant="outline" className="gap-2 rounded-xl">
            <a href={hashHref("/auth")}>Sign in to create lists</a>
          </Button>
        )}
      </div>

      {loading ? (
        <ListSkeleton rows={3} />
      ) : (
        <>
          {myLists?.lists.length ? (
            <section aria-labelledby="my-lists" className="mb-10">
              <h2 id="my-lists" className="mb-4 text-lg font-bold text-foreground">Your lists</h2>
              <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {myLists.lists.map((list) => (
                  <li key={list.id}>
                    <ListCard list={list} />
                  </li>
                ))}
              </ul>
            </section>
          ) : null}

          <section aria-labelledby="pub-lists">
            <h2 id="pub-lists" className="mb-4 text-lg font-bold text-foreground">Public lists</h2>
            {data?.lists.length ? (
              <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {data.lists.map((list) => (
                  <li key={list.id}>
                    <ListCard list={list} />
                  </li>
                ))}
              </ul>
            ) : (
              <EmptyState
                title="No public lists yet"
                description="Be the first — create a list and curate your favorite binge-worthy picks."
                icon={<ListPlus className="size-6" aria-hidden />}
              />
            )}
          </section>

          <PeopleDirectory />
        </>
      )}

      {/* Create list dialog */}
      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Create a list</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="list-title">Title</Label>
              <Input
                id="list-title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                maxLength={120}
                placeholder="Best Sci-Fi to Binge"
                className="rounded-xl"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="list-desc">Description</Label>
              <Textarea
                id="list-desc"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                maxLength={600}
                rows={3}
                placeholder="What ties these shows together?"
                className="rounded-xl"
              />
            </div>
            <label className="flex items-center justify-between gap-3 rounded-xl border border-border px-4 py-3">
              <span className="text-sm">Public list</span>
              <Switch checked={isPublic} onCheckedChange={setIsPublic} aria-label="Make list public" />
            </label>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setCreateOpen(false)} className="rounded-xl">Cancel</Button>
            <Button onClick={create} disabled={busy || title.trim().length < 3} className="rounded-xl">
              {busy ? "Creating…" : "Create list"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function ListCard({ list }: { list: ShowListDto }) {
  return (
    <a
      href={hashHref(`/list/${list.id}`)}
      className="group flex flex-col rounded-2xl border border-border bg-card p-5 transition-colors hover:border-primary/40"
    >
      <h3 className="text-base font-bold text-foreground transition-colors group-hover:text-primary">
        {list.title}
      </h3>
      {list.description ? (
        <p className="mt-1.5 line-clamp-2 text-sm text-muted-foreground">{list.description}</p>
      ) : null}
      <p className="mt-3 text-xs text-muted-foreground">
        by <span className="font-medium text-foreground/80">{list.username}</span> ·{" "}
        {list.itemCount} show{list.itemCount === 1 ? "" : "s"} · updated {timeAgo(list.updatedAt)}
      </p>
    </a>
  );
}

/** People directory: search users and follow/unfollow. */
function PeopleDirectory() {
  const { user } = useAuth();
  const [q, setQ] = useState("");
  const debounced = useDebounce(q.trim(), 400);

  const { data, loading } = useFetch(
    useCallback(
      (signal: AbortSignal) =>
        apiGetResult<{ users: UserDirectoryDto[] }>(
          `${ENDPOINTS.users}${debounced ? `?q=${encodeURIComponent(debounced)}` : ""}`,
          { signal },
        ),
      [debounced],
    ),
    [debounced],
  );

  const [local, setLocal] = useState<Map<string, boolean>>(new Map());
  const [busy, setBusy] = useState<string | null>(null);

  const toggleFollow = async (target: UserDirectoryDto) => {
    setBusy(target.id);
    try {
      const res = await apiPost<{ following: boolean }>(ENDPOINTS.follows, { userId: target.id });
      setLocal((prev) => new Map(prev).set(target.id, res.following));
      toast.success(res.following ? `Following ${target.username}` : `Unfollowed ${target.username}`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Couldn't toggle follow.");
    } finally {
      setBusy(null);
    }
  };

  return (
    <section aria-labelledby="people" className="mt-12">
      <h2 id="people" className="flex items-center gap-2 text-lg font-bold text-foreground">
        <Users className="size-5 text-primary" aria-hidden /> Find people to follow
      </h2>

      <div className="relative mt-4 md:max-w-md">
        <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
        <Input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search usernames…"
          aria-label="Search users"
          className="rounded-xl pl-9"
        />
      </div>

      {loading ? (
        <ListSkeleton rows={2} className="mt-4" />
      ) : data?.users.length ? (
        <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {data.users.map((u) => {
            const following = local.get(u.id) ?? u.followedByMe;
            return (
              <li
                key={u.id}
                className="flex items-center gap-3 rounded-2xl border border-border bg-card p-4"
              >
                <a href={hashHref(`/user/${u.id}`)} className="shrink-0" aria-label={`${u.username}'s profile`}>
                  <Avatar className="size-10 border border-border">
                    {u.avatarUrl ? <AvatarImage src={u.avatarUrl} alt={u.username} /> : null}
                    <AvatarFallback className="bg-primary/20 text-sm font-bold text-primary">
                      {initials(u.username)}
                    </AvatarFallback>
                  </Avatar>
                </a>
                <div className="min-w-0 flex-1">
                  <a
                    href={hashHref(`/user/${u.id}`)}
                    className="block truncate text-sm font-semibold text-foreground hover:text-primary"
                  >
                    {u.username}
                  </a>
                  <p className="truncate text-xs text-muted-foreground">
                    {u.followers} follower{u.followers === 1 ? "" : "s"} · {u.reviews} reviews
                  </p>
                </div>
                {user && user.id !== u.id ? (
                  <Button
                    size="sm"
                    variant={following ? "outline" : "default"}
                    disabled={busy === u.id}
                    onClick={() => toggleFollow(u)}
                    className="shrink-0 rounded-lg"
                  >
                    {following ? "Following" : "Follow"}
                  </Button>
                ) : null}
              </li>
            );
          })}
        </ul>
      ) : (
        <p className="mt-4 text-sm text-muted-foreground">
          {debounced ? "No users match that search." : "No public users yet — invite a friend!"}
        </p>
      )}
    </section>
  );
}

interface UserDirectoryDto {
  id: string;
  username: string;
  bio: string;
  avatarUrl: string;
  followers: number;
  reviews: number;
  followedByMe: boolean;
}

/* ---------------- Single list detail ---------------- */

export function ListDetailView({ listId }: { listId: string }) {
  useDocumentTitle("List");
  const { user } = useAuth();
  const [addOpen, setAddOpen] = useState(false);
  const [query, setQuery] = useState("");
  const debounced = useDebounce(query.trim(), 400);
  const [busy, setBusy] = useState(false);

  const { data, loading, error, refetch } = useFetch(
    useCallback(
      (signal: AbortSignal) => apiGetResult<{ lists: ShowListDto[] }>(`${ENDPOINTS.lists}?listId=${encodeURIComponent(listId)}`, { signal }),
      [listId],
    ),
    [listId],
  );

  const list = data?.lists[0] ?? null;

  const { data: searchResults, loading: searching } = useFetch(
    useCallback(
      (signal: AbortSignal) =>
        debounced.length >= 2
          ? searchShows(debounced, signal)
          : Promise.resolve({ data: [], offline: false }),
      [debounced],
    ),
    [debounced],
  );

  // Hydrate full show data for list items from the catalogue pool.
  const { data: pool } = useCatalogue(3);
  const shows = useMemo(() => {
    if (!list || !pool) return [];
    const byId = new Map(pool.map((s) => [s.id, s]));
    return list.showIds.map((id) => byId.get(id)).filter((s): s is TvmazeShow => Boolean(s));
  }, [list, pool]);

  const addItem = async (show: TvmazeShow) => {
    setBusy(true);
    try {
      await apiPost(ENDPOINTS.lists, { action: "add", listId, showId: show.id });
      toast.success(`Added ${show.name}`);
      setAddOpen(false);
      setQuery("");
      refetch();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Couldn't add the show.");
    } finally {
      setBusy(false);
    }
  };

  const removeItem = async (showId: number) => {
    setBusy(true);
    try {
      await apiPost(ENDPOINTS.lists, { action: "remove", listId, showId });
      refetch();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Couldn't remove the show.");
    } finally {
      setBusy(false);
    }
  };

  if (loading) return <ListSkeleton rows={4} className="mx-auto max-w-5xl px-4 py-10 md:px-6" />;
  if (error || !list) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 md:px-6">
        <EmptyState
          title="List not found"
          description="This list doesn't exist, was made private, or was deleted."
          action={
            <Button asChild variant="outline" className="rounded-xl">
              <a href={hashHref("/lists")}>Back to lists</a>
            </Button>
          }
        />
      </div>
    );
  }

  const isOwner = user?.id === list.userId;

  return (
    <div className="mx-auto max-w-7xl px-4 pb-16 pt-8 md:px-6">
      <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0">
          <h1 className="text-2xl font-black tracking-tight text-foreground md:text-3xl">{list.title}</h1>
          {list.description ? (
            <p className="mt-2 max-w-2xl text-sm text-muted-foreground">{list.description}</p>
          ) : null}
          <p className="mt-2 text-xs text-muted-foreground">
            curated by{" "}
            <a href={hashHref(`/user/${list.userId}`)} className="font-medium text-primary hover:underline">
              {list.username}
            </a>{" "}
            · {list.itemCount} show{list.itemCount === 1 ? "" : "s"} ·{" "}
            {list.isPublic ? "public" : "private"}
          </p>
        </div>
        {isOwner ? (
          <Button onClick={() => setAddOpen(true)} className="gap-2 rounded-xl">
            <Plus className="size-4" aria-hidden /> Add show
          </Button>
        ) : null}
      </div>

      {shows.length ? (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-6">
          {shows.map((show) => (
            <div key={show.id} className="relative">
              <a
                href={hashHref(`/show/${show.id}`)}
                className="block rounded-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <div className="overflow-hidden rounded-2xl border border-border/70 bg-card">
                  <PosterImage src={show.image} alt={`${show.name} poster`} className="aspect-[2/3] w-full object-cover" />
                </div>
                <p className="mt-2 truncate text-sm font-semibold text-foreground">{show.name}</p>
              </a>
              {isOwner ? (
                <Button
                  size="icon"
                  variant="secondary"
                  aria-label={`Remove ${show.name} from list`}
                  onClick={() => removeItem(show.id)}
                  disabled={busy}
                  className="absolute right-2 top-2 size-8 rounded-lg bg-black/60 opacity-0 backdrop-blur-sm transition-opacity hover:bg-black/80 focus-visible:opacity-100 group-hover:opacity-100"
                >
                  <Trash2 className="size-4" aria-hidden />
                </Button>
              ) : null}
            </div>
          ))}
        </div>
      ) : (
        <EmptyState
          title="This list is empty"
          description={isOwner ? "Add shows with the button above." : "The curator hasn't added any shows yet."}
          icon={<ListPlus className="size-6" aria-hidden />}
        />
      )}

      <p className="mt-10 text-xs text-muted-foreground">
        Items are matched against TVMaze&apos;s catalogue; shows outside the loaded
        catalogue pages appear once browsed.
      </p>

      {/* Add show dialog */}
      <Dialog open={addOpen} onOpenChange={setAddOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Add a show to “{list.title}”</DialogTitle>
          </DialogHeader>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search TVMaze…"
              aria-label="Search shows to add"
              autoFocus
              className="rounded-xl pl-9"
            />
          </div>
          <div className="max-h-80 overflow-y-auto">
            {searching ? (
              <p className="py-6 text-center text-sm text-muted-foreground">Searching…</p>
            ) : searchResults?.length ? (
              <ul className="space-y-1">
                {searchResults.slice(0, 10).map(({ show }) => (
                  <li key={show.id}>
                    <button
                      type="button"
                      onClick={() => addItem(show)}
                      disabled={busy || list.showIds.includes(show.id)}
                      className="flex w-full items-center gap-3 rounded-xl px-2 py-2 text-left transition-colors hover:bg-accent disabled:opacity-40"
                    >
                      {show.image?.medium ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={show.image.medium} alt="" className="h-12 w-8 shrink-0 rounded-md object-cover" loading="lazy" />
                      ) : (
                        <span className="h-12 w-8 shrink-0 rounded-md bg-muted" aria-hidden />
                      )}
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-medium text-foreground">{show.name}</span>
                        <span className="block truncate text-xs text-muted-foreground">
                          {show.premiered?.slice(0, 4) ?? "—"} · {show.genres?.[0] ?? "Series"}
                        </span>
                      </span>
                      <span className="shrink-0 text-xs font-medium text-primary">
                        {list.showIds.includes(show.id) ? "Added" : "Add"}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="py-6 text-center text-sm text-muted-foreground">
                {debounced.length >= 2 ? "No results." : "Type at least 2 characters to search."}
              </p>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
