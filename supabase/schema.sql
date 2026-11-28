-- Run this once in Supabase → SQL Editor.
-- Each user can only see and change their own decks (Row Level Security).

create table if not exists public.decks (
  id          uuid primary key,
  user_id     uuid not null references auth.users (id) on delete cascade default auth.uid(),
  title       text not null,
  summary     text not null default '',
  key_points  jsonb not null default '[]'::jsonb,
  cards       jsonb not null default '[]'::jsonb,
  quiz        jsonb not null default '[]'::jsonb,
  created_at  timestamptz not null default now()
);

create index if not exists decks_user_created_idx on public.decks (user_id, created_at desc);

alter table public.decks enable row level security;

drop policy if exists "decks_select_own" on public.decks;
drop policy if exists "decks_insert_own" on public.decks;
drop policy if exists "decks_update_own" on public.decks;
drop policy if exists "decks_delete_own" on public.decks;

create policy "decks_select_own" on public.decks for select using (auth.uid() = user_id);
create policy "decks_insert_own" on public.decks for insert with check (auth.uid() = user_id);
create policy "decks_update_own" on public.decks for update using (auth.uid() = user_id);
create policy "decks_delete_own" on public.decks for delete using (auth.uid() = user_id);

-- Newer Supabase projects don't expose new tables to the API automatically.
-- Signed-in users need table access; the policies above still limit them to their own rows.
grant select, insert, update, delete on table public.decks to authenticated;
