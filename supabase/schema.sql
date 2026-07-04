-- Task Nest schema
-- Run this once in the Supabase SQL editor (or via `supabase db push`) against
-- a fresh project. Safe to re-run: every statement is idempotent.

create extension if not exists "pgcrypto";

-- ---------------------------------------------------------------------------
-- todos
-- ---------------------------------------------------------------------------
create table if not exists todos (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  completed boolean not null default false,
  date date not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Every read is either "todos on this exact day" or "todos in this date
-- range" (statistics page), so a single index on `date` covers both.
create index if not exists todos_date_idx on todos (date);

-- Keep `updated_at` current on every update.
create or replace function set_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

drop trigger if exists todos_set_updated_at on todos;
create trigger todos_set_updated_at
  before update on todos
  for each row
  execute function set_updated_at();

-- ---------------------------------------------------------------------------
-- Row level security
--
-- This is a single-user, no-auth app talking to Supabase with the public
-- anon key, so there is no per-user data to isolate. We still enable RLS
-- (rather than leaving the table wide open at the Postgres level) and add a
-- single permissive policy, which is the simplest "sane" default for this
-- use case. If you later add authentication, replace this policy with one
-- scoped to `auth.uid()`.
-- ---------------------------------------------------------------------------
alter table todos enable row level security;

drop policy if exists "Allow all access to todos" on todos;
create policy "Allow all access to todos"
  on todos
  for all
  using (true)
  with check (true);
