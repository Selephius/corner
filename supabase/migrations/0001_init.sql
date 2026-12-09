-- CORNER. — initial schema
-- Run in Supabase SQL editor or via `supabase db push`.

create extension if not exists pg_trgm;
create extension if not exists "uuid-ossp";

-- ───────────────────────────── enums
create type stance as enum ('Orthodox', 'Southpaw', 'Switch');
create type fighter_status as enum ('Active', 'Inactive', 'Retired');
create type sex as enum ('M', 'F');
create type bout_status as enum ('Scheduled', 'Completed', 'Cancelled', 'NoContest');
create type result_method as enum ('KO', 'TKO', 'RTD', 'UD', 'SD', 'MD', 'DQ', 'TD', 'Draw', 'NC');

-- ───────────────────────────── reference
create table weight_classes (
  id smallserial primary key,
  slug text unique not null,           -- 'heavyweight'
  name text not null,                  -- 'Heavyweight'
  limit_lb numeric(5,1),               -- null = unlimited
  sort_order smallint not null,
  sex sex not null default 'M'
);

create table organizations (
  id smallserial primary key,
  code text unique not null,           -- 'WBC'
  name text not null,
  founded_year smallint,
  founded_note text,
  notes text,
  color text,                           -- hex, for belt badges
  is_active boolean not null default true  -- only active orgs are shown / recognised
);

-- ───────────────────────────── fighters
create table fighters (
  id uuid primary key default uuid_generate_v4(),
  slug text unique not null,
  first_name text not null,
  last_name text not null,
  nickname text,
  dob date,
  nationality char(2) not null,         -- ISO 3166-1 alpha-2
  sex sex not null default 'M',
  stance stance,
  height_cm smallint,
  reach_cm smallint,
  weight_class_id smallint references weight_classes(id),
  status fighter_status not null default 'Active',
  -- Glicko-2 state (display scale)
  current_rating double precision not null default 1500,
  rating_deviation double precision not null default 350,
  volatility double precision not null default 0.06,
  -- denormalised record, maintained by trigger
  wins int not null default 0,
  losses int not null default 0,
  draws int not null default 0,
  ko_wins int not null default 0,
  last_fight_date date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index fighters_rating_idx on fighters (weight_class_id, current_rating desc) where status = 'Active';
create index fighters_name_trgm on fighters using gin ((first_name || ' ' || last_name) gin_trgm_ops);

create table fighter_aliases (
  id bigserial primary key,
  fighter_id uuid not null references fighters(id) on delete cascade,
  alias text not null,                  -- 'Aleksandr Usyk'
  unique (fighter_id, alias)
);
create index fighter_aliases_trgm on fighter_aliases using gin (alias gin_trgm_ops);

-- ───────────────────────────── events & bouts
create table events (
  id uuid primary key default uuid_generate_v4(),
  slug text unique not null,
  name text not null,
  date date not null,
  venue text, city text, country char(2),
  promoter text, broadcaster text
);
create index events_date_idx on events (date desc);

create table bouts (
  id uuid primary key default uuid_generate_v4(),
  event_id uuid references events(id) on delete cascade,
  fighter_a_id uuid not null references fighters(id),
  fighter_b_id uuid not null references fighters(id),
  weight_class_id smallint references weight_classes(id),
  scheduled_rounds smallint not null default 12,
  status bout_status not null default 'Scheduled',
  winner_id uuid references fighters(id),          -- null = draw / NC / scheduled
  result_method result_method,
  end_round smallint,
  end_time interval,
  star_rating smallint check (star_rating between 1 and 5),
  is_title_fight boolean not null default false,
  referee text,
  check (fighter_a_id <> fighter_b_id),
  check (winner_id is null or winner_id in (fighter_a_id, fighter_b_id))
);
create index bouts_fighter_a_idx on bouts (fighter_a_id);
create index bouts_fighter_b_idx on bouts (fighter_b_id);

create table bout_titles (                          -- belts on the line
  bout_id uuid references bouts(id) on delete cascade,
  title_id int,
  primary key (bout_id, title_id)
);

create table bout_judges_scores (
  id bigserial primary key,
  bout_id uuid not null references bouts(id) on delete cascade,
  judge_name text not null,
  fighter_a_score smallint not null,
  fighter_b_score smallint not null
);

-- ───────────────────────────── titles
create table titles (
  id serial primary key,
  organization_id smallint not null references organizations(id),
  weight_class_id smallint not null references weight_classes(id),
  kind text not null default 'World',              -- World / Interim / Regular / Super
  unique (organization_id, weight_class_id, kind)
);
alter table bout_titles add foreign key (title_id) references titles(id);

create table title_reigns (
  id bigserial primary key,
  title_id int not null references titles(id),
  fighter_id uuid not null references fighters(id),
  won_date date not null,
  lost_date date,                                  -- null = current champion
  defenses_count smallint not null default 0
);
create index title_reigns_current_idx on title_reigns (title_id) where lost_date is null;

-- ───────────────────────────── rating history
create table rating_history (
  id bigserial primary key,
  fighter_id uuid not null references fighters(id) on delete cascade,
  bout_id uuid references bouts(id) on delete set null,   -- null = inactivity decay entry
  date date not null,
  rating_before double precision not null,
  rating_after double precision not null,
  rating_change double precision generated always as (rating_after - rating_before) stored,
  rd_after double precision not null
);
create index rating_history_fighter_idx on rating_history (fighter_id, date);

-- monthly snapshot of ranks, used for ▲/▼ movement arrows
create table ranking_snapshots (
  snapshot_date date not null,
  weight_class_id smallint references weight_classes(id),   -- null = P4P
  fighter_id uuid not null references fighters(id) on delete cascade,
  rank smallint not null,
  rating double precision not null,
  primary key (snapshot_date, weight_class_id, fighter_id)
);

-- ───────────────────────────── community
create table profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  username text unique,
  is_admin boolean not null default false,
  created_at timestamptz not null default now()
);

create table user_predictions (
  id bigserial primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  bout_id uuid not null references bouts(id) on delete cascade,
  predicted_winner_id uuid references fighters(id),          -- null = draw
  predicted_method text check (predicted_method in ('KO','DEC','DRAW')),
  created_at timestamptz not null default now(),
  unique (user_id, bout_id)
);

create table user_rankings (
  id bigserial primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  weight_class_id smallint references weight_classes(id),   -- null = P4P
  fighter_id uuid not null references fighters(id),
  position smallint not null check (position between 1 and 10),
  updated_at timestamptz not null default now(),
  unique (user_id, weight_class_id, position),
  unique (user_id, weight_class_id, fighter_id)
);

-- community ranking = average position (missing = 11)
create view community_rankings as
select weight_class_id, fighter_id,
       avg(position)::numeric(4,2) as avg_position,
       count(*) as votes
from user_rankings
group by weight_class_id, fighter_id;

-- ───────────────────────────── search
create or replace function search_all(q text)
returns table (kind text, id uuid, slug text, label text, score real)
language sql stable as $$
  select 'fighter', f.id, f.slug, f.first_name || ' ' || f.last_name,
         greatest(similarity(f.first_name || ' ' || f.last_name, q),
                  coalesce((select max(similarity(a.alias, q)) from fighter_aliases a where a.fighter_id = f.id), 0))
  from fighters f
  where (f.first_name || ' ' || f.last_name) % q
     or exists (select 1 from fighter_aliases a where a.fighter_id = f.id and a.alias % q)
  union all
  select 'event', e.id, e.slug, e.name, similarity(e.name, q)
  from events e where e.name % q
  order by 5 desc
  limit 12;
$$;

-- ───────────────────────────── record bookkeeping trigger
-- Ratings are recomputed by the Edge Function / admin API (Glicko-2 lives in TS);
-- the W-L-D record is kept in-database so it can never drift.
create or replace function refresh_fighter_record(fid uuid) returns void
language sql as $$
  update fighters f set
    wins   = (select count(*) from bouts b where b.status = 'Completed' and b.winner_id = fid),
    losses = (select count(*) from bouts b where b.status = 'Completed' and b.winner_id is not null
                and b.winner_id <> fid and fid in (b.fighter_a_id, b.fighter_b_id)),
    draws  = (select count(*) from bouts b where b.status = 'Completed' and b.result_method = 'Draw'
                and fid in (b.fighter_a_id, b.fighter_b_id)),
    ko_wins = (select count(*) from bouts b where b.status = 'Completed' and b.winner_id = fid
                and b.result_method in ('KO','TKO','RTD')),
    last_fight_date = (select max(e.date) from bouts b join events e on e.id = b.event_id
                where b.status = 'Completed' and fid in (b.fighter_a_id, b.fighter_b_id)),
    updated_at = now()
  where f.id = fid;
$$;

create or replace function bouts_after_change() returns trigger
language plpgsql as $$
begin
  perform refresh_fighter_record(coalesce(new.fighter_a_id, old.fighter_a_id));
  perform refresh_fighter_record(coalesce(new.fighter_b_id, old.fighter_b_id));
  return null;
end $$;

create trigger bouts_record_trg
after insert or update or delete on bouts
for each row execute function bouts_after_change();

-- ───────────────────────────── inactivity (call weekly via pg_cron)
-- 12+ months: RD grows (handled in TS); 18+ months: hidden from active rankings.
create or replace function apply_inactivity() returns void
language sql as $$
  update fighters set status = 'Inactive'
  where status = 'Active' and last_fight_date < (current_date - interval '18 months');
$$;
-- select cron.schedule('inactivity', '0 3 * * 1', 'select apply_inactivity()');

-- ───────────────────────────── RLS
create or replace function is_admin() returns boolean
language sql stable security definer as $$
  select coalesce((select is_admin from profiles where id = auth.uid()), false);
$$;

do $$
declare t text;
begin
  foreach t in array array['weight_classes','organizations','fighters','fighter_aliases','events',
    'bouts','bout_titles','bout_judges_scores','titles','title_reigns','rating_history','ranking_snapshots']
  loop
    execute format('alter table %I enable row level security', t);
    execute format('create policy "public read" on %I for select using (true)', t);
    execute format('create policy "admin write" on %I for all using (is_admin()) with check (is_admin())', t);
  end loop;
end $$;

alter table profiles enable row level security;
create policy "read profiles" on profiles for select using (true);
create policy "own profile" on profiles for update using (id = auth.uid())
  with check (id = auth.uid() and is_admin = (select is_admin from profiles where id = auth.uid()));

alter table user_predictions enable row level security;
create policy "read predictions" on user_predictions for select using (true);
create policy "own predictions" on user_predictions for all using (user_id = auth.uid())
  with check (user_id = auth.uid()
    and exists (select 1 from bouts b where b.id = bout_id and b.status = 'Scheduled'));

alter table user_rankings enable row level security;
create policy "read rankings" on user_rankings for select using (true);
create policy "own rankings" on user_rankings for all using (user_id = auth.uid()) with check (user_id = auth.uid());

-- ───────────────────────────── reference data
insert into weight_classes (slug, name, limit_lb, sort_order) values
 ('minimumweight','Minimumweight',105,1), ('light-flyweight','Light Flyweight',108,2),
 ('flyweight','Flyweight',112,3), ('super-flyweight','Super Flyweight',115,4),
 ('bantamweight','Bantamweight',118,5), ('super-bantamweight','Super Bantamweight',122,6),
 ('featherweight','Featherweight',126,7), ('super-featherweight','Super Featherweight',130,8),
 ('lightweight','Lightweight',135,9), ('super-lightweight','Super Lightweight',140,10),
 ('welterweight','Welterweight',147,11), ('super-welterweight','Super Welterweight',154,12),
 ('middleweight','Middleweight',160,13), ('super-middleweight','Super Middleweight',168,14),
 ('light-heavyweight','Light Heavyweight',175,15), ('cruiserweight','Cruiserweight',200,16),
 ('heavyweight','Heavyweight',null,17);

-- Phase 1: the four major sanctioning bodies only.
insert into organizations (code, name, founded_year, founded_note, notes, color) values
 ('WBA','World Boxing Association',1921,'as the NBA; renamed 1962','Oldest of the four major bodies; awards multiple belt tiers.','#d4a72c'),
 ('WBC','World Boxing Council',1963,null,'Known for its green and gold belt and high profile among major stars.','#22a55a'),
 ('IBF','International Boxing Federation',1983,'formed from the USBA','Recognized as a major body in the 1980s; known for strict mandatory title defenses.','#e5262d'),
 ('WBO','World Boxing Organization',1988,null,'Youngest of the four major sanctioning bodies; gained full major status in the 2000s.','#3b82f6');
