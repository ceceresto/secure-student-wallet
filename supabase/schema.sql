-- Also enable: Authentication -> Sign In / Providers -> "Allow anonymous sign-ins".
-- Each device gets an anonymous Supabase user, and every row belongs to that user.

create table if not exists public.profiles (
  user_id    uuid primary key default auth.uid() references auth.users (id) on delete cascade,
  name       text not null,
  course     text not null,
  year       text not null,
  updated_at timestamptz not null default now()
);

create table if not exists public.preferences (
  user_id               uuid primary key default auth.uid() references auth.users (id) on delete cascade,
  biometric_enabled     boolean not null default false,
  notifications_enabled boolean not null default true,
  dark_mode             boolean not null default false,
  updated_at            timestamptz not null default now()
);

-- One summary row per user (no row exists until the first upsert).
create table if not exists public.dashboard_summary (
  user_id     uuid primary key default auth.uid() references auth.users (id) on delete cascade,
  balance     numeric(12,2) not null default 1500,
  spent_today numeric(12,2) not null default 250,
  savings     numeric(12,2) not null default 600,
  updated_at  timestamptz not null default now()
);

alter table public.profiles          enable row level security;
alter table public.preferences       enable row level security;
alter table public.dashboard_summary enable row level security;

create policy "own profile"     on public.profiles
  for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "own preferences" on public.preferences
  for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "own summary"     on public.dashboard_summary
  for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());