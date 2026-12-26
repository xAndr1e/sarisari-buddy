-- OPTIONAL / FOR REVIEW ONLY — DO NOT APPLY BLINDLY.
-- Purpose: store basic user profile data linked to Supabase Auth users.
-- Before applying:
-- 1) Inspect existing schema/tables in Supabase Dashboard or via SQL.
-- 2) If a profiles/users table already exists, reuse/extend it instead.
-- 3) Apply manually in a development/staging project first.
--
-- This script is idempotent where practical, but still review carefully.

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  email text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

comment on table public.profiles is 'Basic profile data for authenticated users.';

alter table public.profiles enable row level security;

-- Policies: users can read/update only their own profile.
drop policy if exists "profiles_select_own" on public.profiles;
create policy "profiles_select_own"
  on public.profiles
  for select
  to authenticated
  using ((select auth.uid()) = id);

drop policy if exists "profiles_insert_own" on public.profiles;
create policy "profiles_insert_own"
  on public.profiles
  for insert
  to authenticated
  with check ((select auth.uid()) = id);

drop policy if exists "profiles_update_own" on public.profiles;
create policy "profiles_update_own"
  on public.profiles
  for update
  to authenticated
  using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);

-- Optional: auto-create a profile row when a new auth user is created.
-- Uses SECURITY DEFINER because it runs on auth.users trigger context.
-- Keep function in public only if you intentionally expose it; otherwise move to a private schema.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, full_name, email)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'full_name', new.raw_user_meta_data ->> 'name'),
    new.email
  )
  on conflict (id) do update
    set full_name = excluded.full_name,
        email = excluded.email,
        updated_at = now();
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();
