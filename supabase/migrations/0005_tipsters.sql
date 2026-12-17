-- Nicknames, the public tipster leaderboard, reports and bans.
-- Run once in Supabase → SQL Editor, after 0002–0004. Safe to run again.
--
-- What it adds:
--   profiles        one row per user: nickname (3–20 chars, filtered), "show me on the leaderboard" (off by default)
--   blocked_words   words a nickname may not contain (moderators can add more in the Table Editor)
--   fight_results   the winner of fights people picked; written by a moderator from /admin ("Record results")
--   nickname_reports  "report this nickname" from the leaderboard; moderators clear or ban from /admin
--   tipster_board() the public leaderboard: nickname and score only, never e-mail or user id
-- Everything is removed with the account (on delete cascade), like watchlist and picks.

-- ── Profiles ────────────────────────────────────────────────────────────────
create table if not exists public.profiles (
  user_id uuid primary key default auth.uid() references auth.users(id) on delete cascade,
  nickname text check (
    nickname is null or (
      char_length(nickname) between 3 and 20
      -- letters (any language), digits, space, dot, dash, underscore; no space at the ends
      and nickname ~ '^[[:alnum:]_.-]([[:alnum:] _.-]*[[:alnum:]_.-])?$'
    )
  ),
  public_board boolean not null default false,
  banned boolean not null default false,
  nickname_changed_at timestamptz,
  created_at timestamptz not null default now()
);
-- one person per nickname, whatever the letter case
create unique index if not exists profiles_nickname_key on public.profiles (lower(nickname)) where nickname is not null;
alter table public.profiles enable row level security;

drop policy if exists "own profile" on public.profiles;
create policy "own profile" on public.profiles for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
grant select on public.profiles to authenticated;
grant insert (nickname, public_board) on public.profiles to authenticated;
grant update (nickname, public_board) on public.profiles to authenticated;   -- "banned" only moderators, through moderate_nickname()

-- ── Blocked words ───────────────────────────────────────────────────────────
create table if not exists public.blocked_words (word text primary key check (word = lower(word) and char_length(word) between 3 and 40));
alter table public.blocked_words enable row level security;   -- no policies: nobody reads it through the API
insert into public.blocked_words (word) values
  -- pretending to be the site
  ('admin'), ('moderator'), ('corner'), ('official'), ('support'),
  -- English
  ('fuck'), ('cunt'), ('bitch'), ('nigger'), ('nigga'), ('faggot'), ('retard'), ('whore'), ('slut'), ('rapist'), ('nazi'), ('hitler'),
  -- Czech
  ('kurva'), ('kurvy'), ('píča'), ('kokot'), ('čurák'), ('curak'), ('zmrd'), ('debil'), ('buzerant'), ('cikán'), ('cigan'), ('mrdat'), ('šukat'), ('sukat'),
  -- Polish
  ('chuj'), ('pierdol'), ('jebać'), ('jebac'), ('pedał'), ('dziwka'),
  -- German
  ('fotze'), ('wichser'), ('schlampe'), ('hurensohn'), ('schwuchtel'), ('arschloch')
on conflict do nothing;

-- Checks a nickname before it is saved: blocked words (also with spaces, dots or digits in between) and how often it changes.
create or replace function public.check_nickname()
returns trigger
language plpgsql security definer set search_path = ''
as $$
declare
  plain text;
begin
  if tg_op = 'UPDATE' then
    if new.nickname is not distinct from old.nickname then
      return new;
    end if;
  end if;
  if new.nickname is not null then
    if new.banned then
      raise exception 'nickname_banned' using errcode = '22023';
    end if;
    -- "k.u.r.v.a", "Sh1t" → letters only, common digit swaps undone
    plain := regexp_replace(translate(lower(new.nickname), '013457@$', 'oieastas'), '[^[:alpha:]]', '', 'g');
    if exists (select 1 from public.blocked_words w where plain like '%' || w.word || '%') then
      raise exception 'nickname_not_allowed' using errcode = '22023';
    end if;
    -- a set nickname can change once a day (stops abuse and impersonation games)
    if tg_op = 'UPDATE' then
      if old.nickname is not null and old.nickname_changed_at > now() - interval '1 day' then
        raise exception 'nickname_too_soon' using errcode = '22023';
      end if;
    end if;
  end if;
  new.nickname_changed_at := now();
  return new;
end;
$$;
drop trigger if exists check_nickname on public.profiles;
create trigger check_nickname before insert or update of nickname on public.profiles
  for each row execute function public.check_nickname();
revoke all on function public.check_nickname() from public, anon, authenticated;

-- ── Fight results (only for fights people picked) ───────────────────────────
create table if not exists public.fight_results (
  fight_key text primary key check (char_length(fight_key) <= 200),
  winner text not null check (winner in ('a', 'b', 'draw')),
  recorded_at timestamptz not null default now()
);
alter table public.fight_results enable row level security;
drop policy if exists "results are public" on public.fight_results;
create policy "results are public" on public.fight_results for select to anon, authenticated using (true);
grant select on public.fight_results to anon, authenticated;

-- Picked fights that have no result yet (moderators only: the /admin page matches them with the site's bout data).
create or replace function public.open_pick_keys()
returns setof text
language sql stable security definer set search_path = ''
as $$
  select distinct p.fight_key from public.picks p
  where exists (select 1 from public.admins a where a.user_id = (select auth.uid()))
    and not exists (select 1 from public.fight_results r where r.fight_key = p.fight_key)
    and left(p.fight_key, 10) < to_char(now(), 'YYYY-MM-DD');
$$;
revoke all on function public.open_pick_keys() from public, anon;
grant execute on function public.open_pick_keys() to authenticated;

-- Saves results sent from /admin: [{"fight_key": "...", "winner": "a" | "b" | "draw"}, …]
create or replace function public.record_results(rows jsonb)
returns integer
language plpgsql security definer set search_path = ''
as $$
declare
  n integer;
begin
  if not exists (select 1 from public.admins a where a.user_id = (select auth.uid())) then
    raise exception 'not a moderator';
  end if;
  insert into public.fight_results (fight_key, winner)
  select r->>'fight_key', r->>'winner' from jsonb_array_elements(rows) r
  on conflict (fight_key) do update set winner = excluded.winner, recorded_at = now();
  get diagnostics n = row_count;
  return n;
end;
$$;
revoke all on function public.record_results(jsonb) from public, anon;
grant execute on function public.record_results(jsonb) to authenticated;

-- ── Leaderboard ─────────────────────────────────────────────────────────────
-- Only people who switched it on, have a nickname, are not banned and have at least 5 decided picks.
-- Draws do not count either way.
create or replace function public.tipster_board()
returns table (nickname text, hits bigint, decided bigint)
language sql stable security definer set search_path = ''
as $$
  select pr.nickname,
         count(*) filter (where p.side = r.winner),
         count(*)
  from public.profiles pr
  join public.picks p on p.user_id = pr.user_id
  join public.fight_results r on r.fight_key = p.fight_key and r.winner <> 'draw'
  where pr.public_board and not pr.banned and pr.nickname is not null
  group by pr.user_id, pr.nickname
  having count(*) >= 5
  order by count(*) filter (where p.side = r.winner) desc, count(*) asc, pr.nickname
  limit 50;
$$;
revoke all on function public.tipster_board() from public;
grant execute on function public.tipster_board() to anon, authenticated;

-- ── Reports and bans ────────────────────────────────────────────────────────
create table if not exists public.nickname_reports (
  id bigint generated always as identity primary key,
  reporter uuid not null default auth.uid() references auth.users(id) on delete cascade,
  target uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (reporter, target)
);
create index if not exists nickname_reports_target_idx on public.nickname_reports (target);
alter table public.nickname_reports enable row level security;   -- no policies: only through the functions below

-- "Report" on the leaderboard: by nickname, at most 10 reports a day per person.
create or replace function public.report_nickname(nick text)
returns void
language plpgsql security definer set search_path = ''
as $$
declare
  who uuid := (select auth.uid());
  t uuid;
begin
  if who is null then raise exception 'not signed in'; end if;
  select user_id into t from public.profiles where lower(nickname) = lower(nick) and public_board and not banned;
  if t is null or t = who then return; end if;
  if (select count(*) from public.nickname_reports where reporter = who and created_at > now() - interval '1 day') >= 10 then
    raise exception 'too_many_reports';
  end if;
  insert into public.nickname_reports (reporter, target) values (who, t) on conflict do nothing;
end;
$$;
revoke all on function public.report_nickname(text) from public, anon;
grant execute on function public.report_nickname(text) to authenticated;

-- Moderators: reported nicknames, most reported first.
create or replace function public.reported_nicknames()
returns table (target uuid, nickname text, reports bigint, last_report timestamptz)
language sql stable security definer set search_path = ''
as $$
  select r.target, pr.nickname, count(*), max(r.created_at)
  from public.nickname_reports r join public.profiles pr on pr.user_id = r.target
  where exists (select 1 from public.admins a where a.user_id = (select auth.uid()))
  group by r.target, pr.nickname
  order by count(*) desc, max(r.created_at) desc;
$$;
revoke all on function public.reported_nicknames() from public, anon;
grant execute on function public.reported_nicknames() to authenticated;

-- Moderators: 'dismiss' (keep it), 'clear' (remove the nickname), 'ban' (remove it and keep the person off the leaderboard).
create or replace function public.moderate_nickname(who uuid, action text)
returns void
language plpgsql security definer set search_path = ''
as $$
begin
  if not exists (select 1 from public.admins a where a.user_id = (select auth.uid())) then
    raise exception 'not a moderator';
  end if;
  if action = 'clear' then
    update public.profiles set nickname = null, public_board = false where user_id = who;
  elsif action = 'ban' then
    update public.profiles set nickname = null, public_board = false, banned = true where user_id = who;
  elsif action <> 'dismiss' then
    raise exception 'unknown action';
  end if;
  delete from public.nickname_reports where target = who;
end;
$$;
revoke all on function public.moderate_nickname(uuid, text) from public, anon;
grant execute on function public.moderate_nickname(uuid, text) to authenticated;
