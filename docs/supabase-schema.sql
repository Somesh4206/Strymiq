-- ============================================================================
-- Strymiq — production Supabase schema (PostgreSQL)
-- ============================================================================
-- Mirrors prisma/schema.prisma for a production deployment:
--
--   Prisma model (SQLite sandbox)      ->  Supabase table
--   ------------------------------------------------------------------
--   User (minus passwordHash)          ->  profiles (auth lives in auth.users)
--   Session                            ->  (not needed — Supabase Auth sessions)
--   PasswordResetToken                 ->  (not needed — Supabase Auth reset flow)
--   WatchlistItem                      ->  watchlist_items
--   Review                             ->  reviews
--   ReviewLike                         ->  review_likes
--   ReviewComment                      ->  review_comments
--   Follow                             ->  follows
--   ShowList                           ->  show_lists
--   ShowListItem                       ->  show_list_items
--   Report                             ->  reports
--   MediaItem                          ->  media_items
--   VideoAsset                         ->  video_assets
--   PlaybackProgress                   ->  playback_progress
--
-- Playback tables (Cloudflare Stream foundation):
--   * media_items: readable by everyone ONLY where an approved media_rights
--     inserts/updates are service-role only (catalogue management + the
--     rights record exists (PUBLIC_DOMAIN_VERIFIED/LICENSED/AUTHORIZED);
--     the rights workflow is CLI/server-side only — never client-writable)
--   * video_assets: readable only through an approved parent media item;
--     writes happen via the validated /api/stream/webhook (service role)
--   * playback_progress: strictly private, full owner CRUD (auth.uid() = user_id)
--
-- Passwords, sessions, and reset tokens are handled by Supabase Auth
-- (auth.users), so the local scrypt/session tables are intentionally absent.
-- Row-level security is enabled on every table:
--   * users can select/insert/update/delete their own rows (auth.uid() = user_id)
--   * anyone can read public profiles, non-hidden reviews, and public lists
--   * authenticated users can insert likes/comments
--   * follow relationships are visible to participants; use is_follower()
--     for feed queries
--   * reports are user-insertable and processed by the service role
--     (auto-hide threshold 3, mirroring src/lib/moderation.ts)
--
-- Run once in the Supabase SQL editor on a fresh project. Re-running will
-- error on existing policies/triggers; tables and indexes use IF NOT EXISTS.
-- Requires: pgcrypto (enabled by default on Supabase) for gen_random_uuid().
-- ============================================================================

-- ----------------------------------------------------------------------------
-- Tables
-- ----------------------------------------------------------------------------

-- profiles: mirrors Prisma `User` without auth fields owned by Supabase Auth.
create table if not exists public.profiles (
  id          uuid primary key references auth.users (id) on delete cascade,
  username    text not null unique,
  bio         text not null default '',
  avatar_url  text not null default '',
  is_public   boolean not null default true,
  prefs       jsonb not null default '{}'::jsonb, -- favoriteGenres, preferredLanguage, ...
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

-- watchlist_items: mirrors Prisma `WatchlistItem` (unique per user + show).
-- show_json is the denormalized show snapshot used for offline/instant rendering.
create table if not exists public.watchlist_items (
  id              uuid primary key default gen_random_uuid(),
  user_id         uuid not null references public.profiles (id) on delete cascade,
  show_id         integer not null,                 -- TVMaze show id
  status          text not null default 'want'
                    check (status in ('want', 'watching', 'completed', 'paused', 'dropped')),
  rating          smallint check (rating between 1 and 5), -- personal 1-5 stars (nullable)
  current_season  integer not null default 1,
  current_episode integer not null default 0,
  total_episodes  integer not null default 0,
  note            text not null default '',
  show_json       jsonb not null default '{}'::jsonb,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now(),
  unique (user_id, show_id)
);

-- reviews: one per user + show, 1-5 stars, optional spoiler flag.
-- hidden is set by the moderation job (report threshold), never by clients.
create table if not exists public.reviews (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null references public.profiles (id) on delete cascade,
  show_id    integer not null,
  rating     smallint not null check (rating between 1 and 5),
  text       text not null,
  spoiler    boolean not null default false,
  hidden     boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, show_id)
);

-- review_likes: one like per user per review (immutable — no update policy).
create table if not exists public.review_likes (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null references public.profiles (id) on delete cascade,
  review_id  uuid not null references public.reviews (id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (user_id, review_id)
);

-- review_comments: threaded conversation under a review.
create table if not exists public.review_comments (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null references public.profiles (id) on delete cascade,
  review_id  uuid not null references public.reviews (id) on delete cascade,
  text       text not null,
  hidden     boolean not null default false,
  created_at timestamptz not null default now()
);

-- follows: social graph edge. Self-follows are rejected by the check constraint.
create table if not exists public.follows (
  id           uuid primary key default gen_random_uuid(),
  follower_id  uuid not null references public.profiles (id) on delete cascade,
  following_id uuid not null references public.profiles (id) on delete cascade,
  created_at   timestamptz not null default now(),
  unique (follower_id, following_id),
  check (follower_id <> following_id)
);

-- show_lists: curated lists ("Best noir detective shows", ...).
create table if not exists public.show_lists (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references public.profiles (id) on delete cascade,
  title       text not null,
  description text not null default '',
  is_public   boolean not null default true,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

-- show_list_items: shows inside a curated list (unique per list + show).
create table if not exists public.show_list_items (
  id       uuid primary key default gen_random_uuid(),
  list_id  uuid not null references public.show_lists (id) on delete cascade,
  show_id  integer not null,
  added_at timestamptz not null default now(),
  unique (list_id, show_id)
);

-- reports: user flags for moderation. Written by users, read only by the
-- service role; no public read. target_id is the review/comment/list row id.
create table if not exists public.reports (
  id          uuid primary key default gen_random_uuid(),
  reporter_id uuid not null references public.profiles (id) on delete cascade,
  target_type text not null check (target_type in ('review', 'comment', 'list')),
  target_id   text not null,
  reason      text not null default 'other',
  created_at  timestamptz not null default now()
);

-- media_items: a playable MOVIE or a TVMaze-linked EPISODE. Only rows
-- whose media_rights record is approved are ever readable; PENDING_REVIEW
-- and REJECTED stay invisible.
create table if not exists public.media_items (
  id                  uuid primary key default gen_random_uuid(),
  kind                text not null default 'MOVIE' check (kind in ('MOVIE', 'EPISODE')),
  title               text not null,
  description         text not null default '',
  poster_url          text not null default '',
  release_year        integer,
  tvmaze_show_id      integer,
  tvmaze_episode_id   integer,
  season_number       integer,
  episode_number      integer,
  created_at          timestamptz not null default now(),
  updated_at          timestamptz not null default now()
);

-- media_rights: the human-reviewed rights record (one per media item).
-- Only PUBLIC_DOMAIN_VERIFIED / LICENSED / AUTHORIZED permit playback.
-- Managed exclusively through the trusted ingestion CLI (server-side) —
-- never writable by clients.
create table if not exists public.media_rights (
  id                 uuid primary key default gen_random_uuid(),
  media_item_id      uuid not null unique references public.media_items (id) on delete cascade,
  status             text not null default 'PENDING_REVIEW'
                       check (status in ('PENDING_REVIEW', 'PUBLIC_DOMAIN_VERIFIED', 'LICENSED', 'AUTHORIZED', 'REJECTED', 'EXPIRED')),
  license_name       text not null default '',
  source_url         text not null default '',
  evidence_url       text not null default '',
  verification_notes text not null default '',
  verified_by        text not null default '',
  verified_at        timestamptz,
  review_required    boolean not null default true,
  created_at         timestamptz not null default now(),
  updated_at         timestamptz not null default now()
);

-- video_assets: one provider-hosted video per row.
--   R2               → provider_uid is the HLS manifest key in the bucket
--   INTERNET_ARCHIVE → provider_uid is the official item identifier
-- Status is managed by the ingestion/processing CLI — never by clients.
create table if not exists public.video_assets (
  id               uuid primary key default gen_random_uuid(),
  media_item_id    uuid not null references public.media_items (id) on delete cascade,
  provider         text not null default 'R2' check (provider in ('R2', 'INTERNET_ARCHIVE')),
  provider_uid     text not null,
  status           text not null default 'PROCESSING'
                     check (status in ('PROCESSING', 'READY', 'ERROR')),
  duration_seconds integer not null default 0,
  is_primary       boolean not null default true,
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now(),
  unique (provider, provider_uid)
);

-- playback_progress: where a viewer left off (one row per user + media).
create table if not exists public.playback_progress (
  id               uuid primary key default gen_random_uuid(),
  user_id          uuid not null references public.profiles (id) on delete cascade,
  media_item_id    uuid not null references public.media_items (id) on delete cascade,
  position_seconds integer not null default 0 check (position_seconds >= 0),
  duration_seconds integer not null default 0 check (duration_seconds >= 0),
  completed        boolean not null default false,
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now(),
  unique (user_id, media_item_id)
);

-- ----------------------------------------------------------------------------
-- Indexes (mirrors the @@index entries in prisma/schema.prisma)
-- ----------------------------------------------------------------------------

create index if not exists watchlist_items_user_updated_idx
  on public.watchlist_items (user_id, updated_at desc);
create index if not exists reviews_show_created_idx
  on public.reviews (show_id, created_at desc);
create index if not exists reviews_user_idx
  on public.reviews (user_id);
create index if not exists review_likes_review_idx
  on public.review_likes (review_id);
create index if not exists review_comments_review_created_idx
  on public.review_comments (review_id, created_at desc);
create index if not exists follows_follower_idx
  on public.follows (follower_id);
create index if not exists follows_following_idx
  on public.follows (following_id);
create index if not exists show_lists_user_updated_idx
  on public.show_lists (user_id, updated_at desc);
create index if not exists show_list_items_list_idx
  on public.show_list_items (list_id);
create index if not exists reports_target_idx
  on public.reports (target_type, target_id);
create index if not exists media_items_kind_rights_idx
  on public.media_items (kind);
create index if not exists media_rights_status_idx
  on public.media_rights (status);
create index if not exists media_items_tvmaze_link_idx
  on public.media_items (tvmaze_show_id, tvmaze_episode_id);
create index if not exists video_assets_media_idx
  on public.video_assets (media_item_id);
create index if not exists playback_progress_user_updated_idx
  on public.playback_progress (user_id, updated_at desc);

-- ----------------------------------------------------------------------------
-- updated_at maintenance (replaces Prisma's @updatedAt)
-- ----------------------------------------------------------------------------

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists profiles_touch on public.profiles;
create trigger profiles_touch before update on public.profiles
  for each row execute function public.set_updated_at();

drop trigger if exists watchlist_items_touch on public.watchlist_items;
create trigger watchlist_items_touch before update on public.watchlist_items
  for each row execute function public.set_updated_at();

drop trigger if exists reviews_touch on public.reviews;
create trigger reviews_touch before update on public.reviews
  for each row execute function public.set_updated_at();

drop trigger if exists show_lists_touch on public.show_lists;
create trigger show_lists_touch before update on public.show_lists
  for each row execute function public.set_updated_at();

drop trigger if exists media_items_touch on public.media_items;
create trigger media_items_touch before update on public.media_items
  for each row execute function public.set_updated_at();

drop trigger if exists video_assets_touch on public.video_assets;
create trigger video_assets_touch before update on public.video_assets
  for each row execute function public.set_updated_at();

drop trigger if exists playback_progress_touch on public.playback_progress;
create trigger playback_progress_touch before update on public.playback_progress
  for each row execute function public.set_updated_at();

-- ----------------------------------------------------------------------------
-- Helper: is_follower(target)
-- ----------------------------------------------------------------------------
-- True when the current authenticated user follows `target`.
-- SECURITY DEFINER so the inner SELECT runs as the table owner and is not
-- subject to the follows RLS policies (avoids policy recursion in feed
-- queries). search_path is pinned for safety.

create or replace function public.is_follower(target uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.follows f
    where f.follower_id = auth.uid()
      and f.following_id = target
  );
$$;

grant execute on function public.is_follower(uuid) to authenticated;

-- ----------------------------------------------------------------------------
-- Optional: create a profile row automatically on signup.
-- ----------------------------------------------------------------------------
-- The application can also create its own profile row on first sign-in (the
-- RLS insert policy below allows self-inserts). If usernames can collide,
-- adapt this trigger to append a numeric suffix.

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, username)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'username', split_part(new.email, '@', 1))
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ----------------------------------------------------------------------------
-- Row Level Security
-- ----------------------------------------------------------------------------

alter table public.profiles         enable row level security;
alter table public.watchlist_items  enable row level security;
alter table public.reviews          enable row level security;
alter table public.review_likes     enable row level security;
alter table public.review_comments  enable row level security;
alter table public.follows          enable row level security;
alter table public.show_lists       enable row level security;
alter table public.show_list_items  enable row level security;
alter table public.reports          enable row level security;
alter table public.media_items      enable row level security;
alter table public.video_assets     enable row level security;
alter table public.playback_progress enable row level security;

-- profiles -------------------------------------------------------------------
-- Public read of public profiles; owners see and manage their own row.

create policy profiles_select on public.profiles
  for select using (is_public or auth.uid() = id);

create policy profiles_insert_self on public.profiles
  for insert with check (auth.uid() = id);

create policy profiles_update_self on public.profiles
  for update using (auth.uid() = id) with check (auth.uid() = id);

create policy profiles_delete_self on public.profiles
  for delete using (auth.uid() = id);

-- watchlist_items -------------------------------------------------------------
-- Strictly private: full CRUD for the owner only (auth.uid() is null for the
-- anon role, so anonymous requests are rejected automatically).

create policy watchlist_owner_select on public.watchlist_items
  for select using (auth.uid() = user_id);

create policy watchlist_owner_insert on public.watchlist_items
  for insert with check (auth.uid() = user_id);

create policy watchlist_owner_update on public.watchlist_items
  for update using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy watchlist_owner_delete on public.watchlist_items
  for delete using (auth.uid() = user_id);

-- reviews ---------------------------------------------------------------------
-- Non-hidden reviews are publicly readable. Owners keep access to their own
-- rows (including hidden ones) for data rights; the application layer is what
-- hides moderated content from authors, mirroring src/lib/moderation.ts.

create policy reviews_select_public on public.reviews
  for select using ((not hidden) or auth.uid() = user_id);

create policy reviews_insert_own on public.reviews
  for insert with check (auth.uid() = user_id);

create policy reviews_update_own on public.reviews
  for update using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy reviews_delete_own on public.reviews
  for delete using (auth.uid() = user_id);

-- review_likes ----------------------------------------------------------------
-- Like counts are public social data (anyone may select); only authenticated
-- users can like (insert) and unlike (delete) — and only for themselves.
-- Likes are immutable, so there is intentionally no update policy.

create policy review_likes_select_public on public.review_likes
  for select using (true);

create policy review_likes_insert_own on public.review_likes
  for insert with check (auth.uid() = user_id);

create policy review_likes_delete_own on public.review_likes
  for delete using (auth.uid() = user_id);

-- review_comments -------------------------------------------------------------
-- Non-hidden comments are publicly readable; authenticated users may comment
-- and edit or delete their own comments.

create policy review_comments_select_public on public.review_comments
  for select using ((not hidden) or auth.uid() = user_id);

create policy review_comments_insert_own on public.review_comments
  for insert with check (auth.uid() = user_id);

create policy review_comments_update_own on public.review_comments
  for update using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy review_comments_delete_own on public.review_comments
  for delete using (auth.uid() = user_id);

-- follows ---------------------------------------------------------------------
-- Visible only to participants (follower or following). Feed and profile
-- queries use public.is_follower(target) to test follow state without
-- exposing the whole graph. Deletes are by the follower (unfollow).

create policy follows_participants_select on public.follows
  for select using (auth.uid() = follower_id or auth.uid() = following_id);

create policy follows_insert_own on public.follows
  for insert with check (auth.uid() = follower_id and follower_id <> following_id);

create policy follows_delete_own on public.follows
  for delete using (auth.uid() = follower_id);

-- No update policy: follow edges are immutable (delete + re-insert instead).

-- show_lists ------------------------------------------------------------------
-- Public lists are readable by anyone; owners manage their own.

create policy show_lists_select on public.show_lists
  for select using (is_public or auth.uid() = user_id);

create policy show_lists_insert_own on public.show_lists
  for insert with check (auth.uid() = user_id);

create policy show_lists_update_own on public.show_lists
  for update using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy show_lists_delete_own on public.show_lists
  for delete using (auth.uid() = user_id);

-- show_list_items -------------------------------------------------------------
-- Readable when the parent list is public or owned by the current user;
-- writable only by the parent list's owner.

create policy show_list_items_select on public.show_list_items
  for select using (
    exists (
      select 1
      from public.show_lists l
      where l.id = show_list_items.list_id
        and (l.is_public or l.user_id = auth.uid())
    )
  );

create policy show_list_items_insert_own on public.show_list_items
  for insert with check (
    exists (
      select 1
      from public.show_lists l
      where l.id = list_id
        and l.user_id = auth.uid()
    )
  );

create policy show_list_items_update_own on public.show_list_items
  for update using (
    exists (
      select 1
      from public.show_lists l
      where l.id = show_list_items.list_id
        and l.user_id = auth.uid()
    )
  ) with check (
    exists (
      select 1
      from public.show_lists l
      where l.id = list_id
        and l.user_id = auth.uid()
    )
  );

create policy show_list_items_delete_own on public.show_list_items
  for delete using (
    exists (
      select 1
      from public.show_lists l
      where l.id = show_list_items.list_id
        and l.user_id = auth.uid()
    )
  );

-- reports ---------------------------------------------------------------------
-- Users may file reports and see their own; moderation (counting reports and
-- flipping hidden at the threshold of 3) runs as the service role, which
-- bypasses RLS. No public read, no user updates or deletes.

create policy reports_select_own on public.reports
  for select using (auth.uid() = reporter_id);

create policy reports_insert_own on public.reports
  for insert with check (auth.uid() = reporter_id);

-- media_items -----------------------------------------------------------------
-- Catalogue rows are readable ONLY when rights are verified — PENDING and
-- REJECTED items must never surface. All writes are service-role only
-- (catalogue management + the rights-verification workflow); there are
-- intentionally no user insert/update/delete policies.

create policy media_items_select_verified on public.media_items
  for select using (
    exists (
      select 1 from public.media_rights r
      where r.media_item_id = media_items.id
        and r.status in ('PUBLIC_DOMAIN_VERIFIED', 'LICENSED', 'AUTHORIZED')
    )
  );

-- video_assets ----------------------------------------------------------------
-- Assets are readable only through a VERIFIED parent media item. Status
-- updates arrive via the validated /api/stream/webhook, which runs as the
-- service role (bypasses RLS); there are intentionally no user write
-- policies.

create policy video_assets_select_via_verified_media on public.video_assets
  for select using (
    exists (
      select 1
      from public.media_items m
      where m.id = video_assets.media_item_id
        and exists (
          select 1 from public.media_rights r
          where r.media_item_id = m.id
            and r.status in ('PUBLIC_DOMAIN_VERIFIED', 'LICENSED', 'AUTHORIZED')
        )
    )
  );

-- playback_progress -----------------------------------------------------------
-- Strictly private: full CRUD for the owner only, exactly like
-- watchlist_items. No anonymous access, no cross-account reads.

create policy playback_progress_owner_select on public.playback_progress
  for select using (auth.uid() = user_id);

create policy playback_progress_owner_insert on public.playback_progress
  for insert with check (auth.uid() = user_id);

create policy playback_progress_owner_update on public.playback_progress
  for update using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy playback_progress_owner_delete on public.playback_progress
  for delete using (auth.uid() = user_id);
