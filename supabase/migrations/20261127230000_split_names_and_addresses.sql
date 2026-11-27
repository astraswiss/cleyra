-- Clients get a person name ("Name") and a company name ("Firma"): at least one is required.
-- Addresses of clients and companies are split into street / postal code / city.
-- Existing data is kept: old names move to contact_name, old addresses to street.

-- ---------------------------------------------------------------------------
-- companies
-- ---------------------------------------------------------------------------
alter table public.companies
  add column street text check (char_length(street) <= 500),
  add column postal_code text check (char_length(postal_code) <= 10),
  add column city text check (char_length(city) <= 100);

update public.companies set street = address where address is not null;
alter table public.companies drop column address;

-- ---------------------------------------------------------------------------
-- clients
-- ---------------------------------------------------------------------------
alter table public.clients
  add column contact_name text check (char_length(contact_name) <= 200),
  add column company_name text check (char_length(company_name) <= 200),
  add column street text check (char_length(street) <= 500),
  add column postal_code text check (char_length(postal_code) <= 10),
  add column city text check (char_length(city) <= 100);

update public.clients set contact_name = name, street = address;
alter table public.clients drop column name, drop column address;

-- A client needs a person name, a company name, or both.
alter table public.clients add constraint clients_contact_or_company_check check (
  char_length(btrim(coalesce(contact_name, ''))) > 0
  or char_length(btrim(coalesce(company_name, ''))) > 0
);

-- What lists show and sort by: the company if there is one, otherwise the person.
alter table public.clients add column display_name text generated always as (
  coalesce(nullif(btrim(company_name), ''), btrim(contact_name))
) stored;
create index clients_company_id_display_name_idx on public.clients (company_id, display_name);

-- ---------------------------------------------------------------------------
-- Column permissions for UPDATE (ids, company_id, created_at, display_name never change)
-- ---------------------------------------------------------------------------
revoke update on public.companies from authenticated;
grant update (name, street, postal_code, city) on public.companies to authenticated;

revoke update on public.clients from authenticated;
grant update (contact_name, company_name, street, postal_code, city, phone, email, notes)
  on public.clients to authenticated;

-- ---------------------------------------------------------------------------
-- create_company with the split address (replaces the version with one address).
-- ---------------------------------------------------------------------------
drop function public.create_company(text, text);

create function public.create_company(
  company_name text,
  company_street text default null,
  company_postal_code text default null,
  company_city text default null
)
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

  insert into public.companies (name, street, postal_code, city)
  values (
    btrim(company_name),
    nullif(btrim(company_street), ''),
    nullif(btrim(company_postal_code), ''),
    nullif(btrim(company_city), '')
  )
  returning id into new_company_id;

  insert into public.memberships (company_id, user_id, role)
  values (new_company_id, caller_id, 'owner');

  return new_company_id;
end;
$$;

revoke all on function public.create_company(text, text, text, text) from public, anon, authenticated;
grant execute on function public.create_company(text, text, text, text) to authenticated;
