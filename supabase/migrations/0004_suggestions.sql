-- Fan suggestions (corrections, missing fights/boxers, photos) with a moderator. Run once in Supabase → SQL Editor.
-- After running it, make yourself a moderator (replace the address with the one you sign in with):
--   insert into public.admins (user_id) select id from auth.users where email = 'YOUR-EMAIL';

create table if not exists public.admins (
  user_id uuid primary key references auth.users(id) on delete cascade
);
alter table public.admins enable row level security;
create policy "admin sees self" on public.admins for select to authenticated using (user_id = auth.uid());
grant select on public.admins to authenticated;

create table if not exists public.suggestions (
  id bigint generated always as identity primary key,
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  kind text not null check (kind in ('fact', 'bout', 'fighter', 'photo')),
  fighter_slug text check (fighter_slug is null or char_length(fighter_slug) between 1 and 120),
  payload jsonb not null check (jsonb_typeof(payload) = 'object' and pg_column_size(payload) < 1500),
  source_url text not null check (source_url ~* '^https?://[^ ]+$' and char_length(source_url) <= 500),
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  admin_note text check (admin_note is null or char_length(admin_note) <= 300),
  created_at timestamptz not null default now(),
  decided_at timestamptz
);
alter table public.suggestions enable row level security;

-- Anyone signed in may send up to 10 a day and sees only their own.
create policy "send own" on public.suggestions for insert to authenticated
  with check (user_id = auth.uid() and status = 'pending'
    and (select count(*) from public.suggestions s where s.user_id = auth.uid() and s.created_at > now() - interval '1 day') < 10);
create policy "read own" on public.suggestions for select to authenticated using (user_id = auth.uid());
-- Moderators see everything and decide.
create policy "moderator reads" on public.suggestions for select to authenticated
  using (exists (select 1 from public.admins a where a.user_id = auth.uid()));
create policy "moderator decides" on public.suggestions for update to authenticated
  using (exists (select 1 from public.admins a where a.user_id = auth.uid()))
  with check (exists (select 1 from public.admins a where a.user_id = auth.uid()));

grant select, insert on public.suggestions to authenticated;
grant update (status, admin_note, decided_at) on public.suggestions to authenticated;

-- What the weekly build reads: approved suggestions only, without who sent them.
create or replace function public.approved_suggestions()
returns table (id bigint, kind text, fighter_slug text, payload jsonb, source_url text, decided_at timestamptz)
language sql stable security definer set search_path = ''
as $$
  select s.id, s.kind, s.fighter_slug, s.payload, s.source_url, s.decided_at
  from public.suggestions s where s.status = 'approved' order by s.id;
$$;
revoke all on function public.approved_suggestions() from public;
grant execute on function public.approved_suggestions() to anon, authenticated;
