-- Cleyra – Phase 1 schema: companies, profiles, memberships, clients, jobs.
--
-- Security model (see DATABASE.md):
--   * Every company row is visible only to its members; only owners write.
--   * Memberships are NEVER written by the client: create_company() is the only way in.
--   * The project has "auto grant API access" disabled, so all grants are explicit below.

-- ---------------------------------------------------------------------------
-- Private schema: helpers that must not be exposed through the Data API.
-- ---------------------------------------------------------------------------
create schema if not exists private;
revoke all on schema private from public;
grant usage on schema private to authenticated;

-- ---------------------------------------------------------------------------
-- Tables
-- ---------------------------------------------------------------------------
create table public.companies (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(btrim(name)) between 1 and 200),
  address text check (char_length(address) <= 500),
  created_at timestamptz not null default now()
);

-- Personal data, not tied to a company: no company_id here.
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text check (char_length(full_name) <= 200),
  language text not null default 'de' check (language in ('de', 'it')),
  created_at timestamptz not null default now()
);

create table public.memberships (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  role text not null check (role in ('owner', 'employee')),
  created_at timestamptz not null default now(),
  unique (company_id, user_id)
);
create index memberships_user_id_idx on public.memberships (user_id);

create table public.clients (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies (id) on delete cascade,
  name text not null check (char_length(btrim(name)) between 1 and 200),
  address text check (char_length(address) <= 500),
  phone text check (char_length(phone) <= 50),
  email text check (char_length(email) <= 320),
  notes text check (char_length(notes) <= 5000),
  created_at timestamptz not null default now(),
  -- Target of the composite foreign key in jobs (same-company check).
  unique (id, company_id)
);
create index clients_company_id_idx on public.clients (company_id);

create table public.jobs (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies (id) on delete cascade,
  client_id uuid not null,
  title text not null check (char_length(btrim(title)) between 1 and 200),
  date date not null, -- local date, Europe/Zurich
  start_time time, -- local time, Europe/Zurich
  duration_minutes integer check (duration_minutes between 1 and 1440),
  notes text check (char_length(notes) <= 5000),
  created_at timestamptz not null default now(),
  -- The client must belong to the SAME company as the job.
  -- "no action" (not "restrict"): deleting a client that still has jobs fails,
  -- but deleting a whole company can still cascade through clients and jobs.
  foreign key (client_id, company_id)
    references public.clients (id, company_id) on delete no action
);
create index jobs_company_id_date_idx on public.jobs (company_id, date);
create index jobs_client_id_company_id_idx on public.jobs (client_id, company_id);

-- ---------------------------------------------------------------------------
-- RLS helper functions (security definer: they read memberships without
-- triggering the memberships policies, which avoids infinite recursion).
-- ---------------------------------------------------------------------------
create function private.is_member(target_company_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.memberships m
    where m.company_id = target_company_id
      and m.user_id = (select auth.uid())
  );
$$;

create function private.is_owner(target_company_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.memberships m
    where m.company_id = target_company_id
      and m.user_id = (select auth.uid())
      and m.role = 'owner'
  );
$$;

-- ---------------------------------------------------------------------------
-- create_company: the ONLY way to become an owner.
-- Creates the company and the owner membership for the caller in one transaction.
-- ---------------------------------------------------------------------------
create function public.create_company(company_name text, company_address text default null)
returns uuid
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  caller_id uuid := (select auth.uid());
  new_company_id uuid;
begin
  if caller_id is null then
    raise exception 'not_authenticated' using errcode = '28000';
  end if;

  -- Serialize calls of the same user, so two parallel calls cannot both pass the check below.
  perform pg_advisory_xact_lock(hashtextextended(caller_id::text, 0));

  if exists (select 1 from public.memberships m where m.user_id = caller_id) then
    raise exception 'already_member' using errcode = 'P0001';
  end if;

  insert into public.companies (name, address)
  values (btrim(company_name), nullif(btrim(company_address), ''))
  returning id into new_company_id;

  insert into public.memberships (company_id, user_id, role)
  values (new_company_id, caller_id, 'owner');

  return new_company_id;
end;
$$;

-- ---------------------------------------------------------------------------
-- Profile for every new user (name and language can come from sign-up metadata).
-- ---------------------------------------------------------------------------
create function private.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, full_name, language)
  values (
    new.id,
    nullif(left(btrim(coalesce(new.raw_user_meta_data ->> 'full_name', '')), 200), ''),
    case
      when new.raw_user_meta_data ->> 'language' in ('de', 'it')
        then new.raw_user_meta_data ->> 'language'
      else 'de'
    end
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function private.handle_new_user();

-- Users that already existed before this migration also get a profile.
insert into public.profiles (id)
select u.id from auth.users u
on conflict (id) do nothing;

-- ---------------------------------------------------------------------------
-- Function permissions (Postgres grants EXECUTE to PUBLIC by default: remove it).
-- ---------------------------------------------------------------------------
revoke all on function private.is_member(uuid) from public, anon, authenticated;
revoke all on function private.is_owner(uuid) from public, anon, authenticated;
revoke all on function private.handle_new_user() from public, anon, authenticated;
revoke all on function public.create_company(text, text) from public, anon, authenticated;

grant execute on function private.is_member(uuid) to authenticated;
grant execute on function private.is_owner(uuid) to authenticated;
grant execute on function public.create_company(text, text) to authenticated;

-- ---------------------------------------------------------------------------
-- Table permissions: nothing for anon; authenticated only what the app needs.
-- UPDATE is granted per column, so ids, company_id and created_at never change.
-- ---------------------------------------------------------------------------
revoke all on public.companies, public.profiles, public.memberships, public.clients, public.jobs
  from public, anon, authenticated;

grant select on public.companies to authenticated;
grant update (name, address) on public.companies to authenticated;

-- Profiles are created by the trigger, so the app only reads and updates them.
grant select on public.profiles to authenticated;
grant update (full_name, language) on public.profiles to authenticated;

-- Read only: memberships are written exclusively by security definer functions.
grant select on public.memberships to authenticated;

grant select, insert, delete on public.clients to authenticated;
grant update (name, address, phone, email, notes) on public.clients to authenticated;

grant select, insert, delete on public.jobs to authenticated;
grant update (client_id, title, date, start_time, duration_minutes, notes) on public.jobs to authenticated;

-- Server-side tools (admin scripts, future services) use the secret key and bypass RLS.
grant all on public.companies, public.profiles, public.memberships, public.clients, public.jobs
  to service_role;

-- ---------------------------------------------------------------------------
-- Row Level Security
-- ---------------------------------------------------------------------------
alter table public.companies enable row level security;
alter table public.profiles enable row level security;
alter table public.memberships enable row level security;
alter table public.clients enable row level security;
alter table public.jobs enable row level security;

-- companies: no INSERT/DELETE policy (insert only through create_company).
create policy "Members can read their company"
  on public.companies for select to authenticated
  using (private.is_member(id));

create policy "Owners can update their company"
  on public.companies for update to authenticated
  using (private.is_owner(id))
  with check (private.is_owner(id));

-- profiles: only your own (colleagues' profiles arrive in Phase 1.5).
create policy "Users can read their own profile"
  on public.profiles for select to authenticated
  using (id = (select auth.uid()));

create policy "Users can update their own profile"
  on public.profiles for update to authenticated
  using (id = (select auth.uid()))
  with check (id = (select auth.uid()));

-- memberships: read only, no write policies at all.
create policy "Users can read their memberships and owners their company's"
  on public.memberships for select to authenticated
  using (user_id = (select auth.uid()) or private.is_owner(company_id));

-- clients: owner only in Phase 1.
create policy "Owners can read clients"
  on public.clients for select to authenticated
  using (private.is_owner(company_id));

create policy "Owners can create clients"
  on public.clients for insert to authenticated
  with check (private.is_owner(company_id));

create policy "Owners can update clients"
  on public.clients for update to authenticated
  using (private.is_owner(company_id))
  with check (private.is_owner(company_id));

create policy "Owners can delete clients"
  on public.clients for delete to authenticated
  using (private.is_owner(company_id));

-- jobs: owner only in Phase 1.
create policy "Owners can read jobs"
  on public.jobs for select to authenticated
  using (private.is_owner(company_id));

create policy "Owners can create jobs"
  on public.jobs for insert to authenticated
  with check (private.is_owner(company_id));

create policy "Owners can update jobs"
  on public.jobs for update to authenticated
  using (private.is_owner(company_id))
  with check (private.is_owner(company_id));

create policy "Owners can delete jobs"
  on public.jobs for delete to authenticated
  using (private.is_owner(company_id));
