-- Community features for the static site: watchlist and fight picks.
-- Run once in Supabase → SQL Editor. Independent of 0001 (which is the larger "all data in the database" plan).

-- Watchlist: fighters a signed-in user follows.
create table if not exists public.watchlist (
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  fighter_slug text not null check (char_length(fighter_slug) between 1 and 120),
  created_at timestamptz not null default now(),
  primary key (user_id, fighter_slug)
);

-- Picks: who a user thinks wins an upcoming fight. fight_key looks like "2026-12-19:devin-haney-liam-paro".
create table if not exists public.picks (
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  fight_key text not null check (char_length(fight_key) between 1 and 200),
  side text not null check (side in ('a', 'b')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (user_id, fight_key)
);

alter table public.watchlist enable row level security;
alter table public.picks enable row level security;

-- Everyone sees only their own rows.
create policy "own watchlist" on public.watchlist for all to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "own picks" on public.picks for all to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());

-- The Data API only reaches what is granted.
grant select, insert, delete on public.watchlist to authenticated;
grant select, insert, update, delete on public.picks to authenticated;

-- Public totals per fight (who picked A or B) without exposing who picked.
create or replace function public.pick_totals(keys text[])
returns table (fight_key text, a bigint, b bigint)
language sql stable security definer set search_path = ''
as $$
  select p.fight_key,
         count(*) filter (where p.side = 'a'),
         count(*) filter (where p.side = 'b')
  from public.picks p
  where p.fight_key = any(keys)
  group by p.fight_key;
$$;
revoke all on function public.pick_totals(text[]) from public;
grant execute on function public.pick_totals(text[]) to anon, authenticated;
