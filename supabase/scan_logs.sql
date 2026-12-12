
-- For Native-Redux (rikiwiki): scan/check history (check-ins and profile imports).
create table if not exists public.scan_logs (
  id             uuid primary key default gen_random_uuid(),
  user_id        uuid not null default auth.uid() references auth.users (id) on delete cascade,
  kind           text not null check (kind in ('checkin', 'profile_import')),
  label          text not null,                       -- place name, or imported student's name
  code           text,                                -- check-in code, e.g. LIB-001, DRER-001
  security_level text not null default 'standard',    -- for future security levels (IAS implementation something)
  scanned_at     timestamptz not null default now()
);

create index if not exists scan_logs_user_time on public.scan_logs (user_id, scanned_at desc);


-- Row Level Security: a user can only see and change THEIR OWN rows
alter table public.scan_logs enable row level security;

create policy "own scan logs" on public.scan_logs
  for all to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

