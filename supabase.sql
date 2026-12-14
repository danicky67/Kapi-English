-- Ejecutar una vez en SQL Editor de tu propio proyecto Supabase.
create table if not exists public.kapi_progress (
  user_id uuid primary key references auth.users(id) on delete cascade,
  learning jsonb not null default '{}'::jsonb check (jsonb_typeof(learning) = 'object'),
  revision bigint not null default 0 check (revision >= 0),
  updated_at timestamptz not null default now()
);
alter table public.kapi_progress enable row level security;
revoke all on public.kapi_progress from anon, authenticated;
grant select, insert, update on public.kapi_progress to authenticated;
drop policy if exists "kapi_read_own" on public.kapi_progress;
create policy "kapi_read_own" on public.kapi_progress for select to authenticated using ((select auth.uid()) = user_id);
drop policy if exists "kapi_insert_own" on public.kapi_progress;
create policy "kapi_insert_own" on public.kapi_progress for insert to authenticated with check ((select auth.uid()) = user_id);
drop policy if exists "kapi_update_own" on public.kapi_progress;
create policy "kapi_update_own" on public.kapi_progress for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
