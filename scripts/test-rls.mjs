// Local RLS test: runs the real migrations on PGlite (Postgres in Node) with a
// minimal copy of Supabase's auth schema and roles, then tries to break isolation.
// Run with: npm run test:rls
import { PGlite } from '@electric-sql/pglite';
import { readdirSync, readFileSync } from 'node:fs';

const SUPABASE_STUB = `
  create role anon nologin;
  create role authenticated nologin;
  create role service_role nologin bypassrls;
  create schema auth;
  grant usage on schema auth to anon, authenticated, service_role;
  grant usage on schema public to anon, authenticated, service_role;
  create table auth.users (id uuid primary key, email text, raw_user_meta_data jsonb default '{}');
  -- Same as Supabase: the user id comes from the JWT claims of the request.
  create function auth.uid() returns uuid language sql stable as $$
    select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid
  $$;
`;

const db = new PGlite();
await db.exec(SUPABASE_STUB);
const migrationsDir = new URL('../supabase/migrations/', import.meta.url);
const migrations = readdirSync(migrationsDir).filter((f) => f.endsWith('.sql')).sort();
const runMigration = async (file) => db.exec(readFileSync(new URL(file, migrationsDir), 'utf8'));

// Data written with the first schema must survive all later migrations.
await runMigration(migrations[0]);
const LEGACY = '00000000-0000-4000-8000-0000000000ee';
await db.query(`insert into public.companies (id, name, address) values ($1, 'Alt GmbH', 'Altweg 1, 3930 Visp')`, [LEGACY]);
await db.query(`insert into public.clients (company_id, name, address) values ($1, 'Hans Alt', 'Seeweg 2, Brig')`, [LEGACY]);
for (const file of migrations.slice(1)) await runMigration(file);
const legacyCompany = (await db.query('select street from public.companies where id = $1', [LEGACY])).rows[0];
const legacyClient = (await db.query('select contact_name, company_name, street, display_name from public.clients where company_id = $1', [LEGACY])).rows[0];
await db.query('delete from public.companies where id = $1', [LEGACY]);

// Runs one statement as a given role/user, inside its own transaction.
async function as(role, userId, sql, params = []) {
  await db.exec('begin');
  await db.query("select set_config('request.jwt.claim.sub', $1, true)", [userId ?? '']);
  await db.exec(`set local role ${role}`);
  try {
    const result = await db.query(sql, params);
    await db.exec('commit');
    // Rows returned (SELECT / RETURNING) or rows changed (UPDATE / DELETE).
    return { rows: result.rows, count: result.rows.length || (result.affectedRows ?? 0) };
  } catch (error) {
    await db.exec('rollback');
    return { error: error.message };
  }
}
const asUser = (userId, sql, params) => as('authenticated', userId, sql, params);
const admin = async (sql, params = []) => (await db.query(sql, params)).rows;

let failures = 0;
function check(name, ok, detail = '') {
  if (!ok) failures += 1;
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${name}${ok || !detail ? '' : `  -> ${JSON.stringify(detail)}`}`);
}
const denied = (name, result) => check(name, Boolean(result.error), result);
const noRows = (name, result) => check(name, !result.error && result.count === 0, result);

check('migration keeps the old company address (in street)', legacyCompany?.street === 'Altweg 1, 3930 Visp', legacyCompany);
check('migration keeps old clients (name -> contact_name, address -> street)',
  legacyClient?.contact_name === 'Hans Alt' && legacyClient.company_name === null
  && legacyClient.street === 'Seeweg 2, Brig' && legacyClient.display_name === 'Hans Alt', legacyClient);

// --- Users -----------------------------------------------------------------
const A = '00000000-0000-4000-8000-00000000000a';
const B = '00000000-0000-4000-8000-00000000000b';
const C = '00000000-0000-4000-8000-00000000000c'; // no membership
await admin(`insert into auth.users (id, email, raw_user_meta_data) values
  ($1, 'a@test.ch', '{"full_name":"Anna","language":"it"}'),
  ($2, 'b@test.ch', '{}'),
  ($3, 'c@test.ch', '{"language":"fr"}')`, [A, B, C]);

const profiles = await admin('select id, full_name, language from public.profiles order by id');
check('trigger creates a profile for every new user', profiles.length === 3, profiles);
check('profile takes name and language from sign-up', profiles[0].full_name === 'Anna' && profiles[0].language === 'it', profiles[0]);
check('unsupported language falls back to de', profiles[2].language === 'de', profiles[2]);

// --- create_company --------------------------------------------------------
const createA = await asUser(A, "select public.create_company('Firma A', ' Bahnhofstrasse 1 ', '8001', 'Zürich') as id");
const companyA = createA.rows?.[0]?.id;
check('A creates company A', Boolean(companyA), createA);
const savedA = (await admin('select name, street, postal_code, city from public.companies where id = $1', [companyA]))[0];
check('company address saved in three trimmed fields',
  savedA?.street === 'Bahnhofstrasse 1' && savedA.postal_code === '8001' && savedA.city === 'Zürich', savedA);
denied('A cannot create a second company', await asUser(A, "select public.create_company('Again')"));
const companyB = (await asUser(B, "select public.create_company('Firma B') as id")).rows?.[0]?.id;
check('B creates company B', Boolean(companyB));
denied('create_company without login fails', await asUser(null, "select public.create_company('X')"));
denied('create_company with empty name fails', await asUser(C, "select public.create_company('   ')"));
const roles = await admin('select user_id, role from public.memberships order by user_id');
check('exactly A and B are owners', roles.length === 2 && roles.every((r) => r.role === 'owner'), roles);

// --- Data for both companies -------------------------------------------------
const insertClient = (user, company, name) =>
  asUser(user, 'insert into public.clients (company_id, contact_name) values ($1, $2) returning id', [company, name]);
const clientA = (await insertClient(A, companyA, 'Kunde A')).rows?.[0]?.id;
const clientB = (await insertClient(B, companyB, 'Kunde B')).rows?.[0]?.id;
check('owners create clients in their own company', Boolean(clientA && clientB));

// --- Client names: person, company or both ---------------------------------
const insertNames = (contact, company) => asUser(A,
  'insert into public.clients (company_id, contact_name, company_name) values ($1, $2, $3) returning id, display_name',
  [companyA, contact, company]);
denied('a client needs a name or a company', await insertNames(null, null));
denied('blank name and company are refused', await insertNames('  ', ''));
const onlyCompany = await insertNames(null, 'Müller AG');
check('company only is allowed, shown as the company', onlyCompany.rows?.[0]?.display_name === 'Müller AG', onlyCompany);
const both = await insertNames('Hans Müller', 'Müller AG');
check('person + company: shown as the company', both.rows?.[0]?.display_name === 'Müller AG', both);
const bothId = both.rows?.[0]?.id;
denied('the shown name cannot be written directly',
  await asUser(A, "update public.clients set display_name = 'x' where id = $1", [bothId]));
denied('removing both names of a client is refused',
  await asUser(A, 'update public.clients set contact_name = null, company_name = null where id = $1', [bothId]));
check('removing the company shows the person',
  (await asUser(A, 'update public.clients set company_name = null where id = $1 returning display_name', [bothId])).rows?.[0]?.display_name === 'Hans Müller');
await admin('delete from public.clients where company_id = $1 and id <> $2', [companyA, clientA]);
check('owner updates own company address',
  (await asUser(A, "update public.companies set street = 'Neuweg 3', postal_code = '3930', city = 'Visp' where id = $1", [companyA])).count === 1);
const insertJob = (user, company, client) =>
  asUser(user, "insert into public.jobs (company_id, client_id, title, date) values ($1, $2, 'Reinigung', '2026-12-01') returning id", [company, client]);
const jobA = (await insertJob(A, companyA, clientA)).rows?.[0]?.id;
const jobB = (await insertJob(B, companyB, clientB)).rows?.[0]?.id;
check('owners create jobs in their own company', Boolean(jobA && jobB));

// --- A must never see or touch B ------------------------------------------
for (const table of ['companies', 'clients', 'jobs', 'memberships', 'profiles']) {
  const result = await asUser(A, `select * from public.${table}`);
  const foreign = (result.rows ?? []).filter((row) =>
    [row.company_id, row.id, row.user_id].some((v) => v && [companyB, clientB, jobB, B].includes(v)));
  check(`A reads no rows of B in ${table}`, !result.error && result.rows.length > 0 && foreign.length === 0, result);
}
noRows('A cannot update company B', await asUser(A, "update public.companies set name = 'hacked' where id = $1", [companyB]));
noRows('A cannot update client B', await asUser(A, "update public.clients set contact_name = 'hacked' where id = $1", [clientB]));
noRows('A cannot update job B', await asUser(A, "update public.jobs set title = 'hacked' where id = $1", [jobB]));
noRows('A cannot update profile B', await asUser(A, "update public.profiles set full_name = 'hacked' where id = $1", [B]));
noRows('A cannot delete job B', await asUser(A, 'delete from public.jobs where id = $1', [jobB]));
noRows('A cannot delete client B', await asUser(A, 'delete from public.clients where id = $1', [clientB]));
denied('A cannot insert a client into company B', await insertClient(A, companyB, 'Fake'));
denied('A cannot insert a job into company B', await insertJob(A, companyB, clientB));
denied('A cannot link its job to client B', await insertJob(A, companyA, clientB));
denied('A cannot move its job to client B', await asUser(A, 'update public.jobs set client_id = $1 where id = $2', [clientB, jobA]));
denied('A cannot move its client to company B', await asUser(A, 'update public.clients set company_id = $1 where id = $2', [companyB, clientA]));
denied('A cannot change a company id', await asUser(A, 'update public.companies set id = gen_random_uuid() where id = $1', [companyA]));
const untouched = await admin("select count(*)::int as n from public.clients where contact_name = 'hacked' or contact_name = 'Fake'");
check('B data is unchanged', untouched[0].n === 0 && (await admin('select 1 from public.jobs where id = $1', [jobB])).length === 1);

// --- Memberships: no direct writes, for anyone --------------------------------
const insertMembership = 'insert into public.memberships (company_id, user_id, role) values ($1, $2, $3)';
denied('C cannot make itself owner of A', await asUser(C, insertMembership, [companyA, C, 'owner']));
denied('C cannot make itself employee of B', await asUser(C, insertMembership, [companyB, C, 'employee']));
denied('A (owner) cannot add members directly', await asUser(A, insertMembership, [companyA, C, 'employee']));
denied('A cannot change roles directly', await asUser(A, "update public.memberships set role = 'employee'"));
denied('A cannot delete memberships directly', await asUser(A, 'delete from public.memberships'));
for (const table of ['companies', 'clients', 'jobs', 'memberships']) {
  noRows(`C without membership sees nothing in ${table}`, await asUser(C, `select * from public.${table}`));
}

// --- Own profile -------------------------------------------------------------
check('A updates own language', (await asUser(A, "update public.profiles set language = 'de' where id = $1", [A])).count === 1);
denied('language must be de or it', await asUser(A, "update public.profiles set language = 'fr' where id = $1", [A]));
denied('A cannot create profiles directly', await asUser(A, 'insert into public.profiles (id) values ($1)', [C]));

// --- Anonymous (not logged in) and private helpers ----------------------------
for (const table of ['companies', 'profiles', 'memberships', 'clients', 'jobs']) {
  denied(`anon cannot read ${table}`, await as('anon', null, `select * from public.${table}`));
}
denied('anon cannot call create_company', await as('anon', null, "select public.create_company('X')"));
denied('anon cannot call private helpers', await as('anon', null, 'select private.is_member($1)', [companyA]));

// --- Delete rules ------------------------------------------------------------
denied('a client with jobs cannot be deleted', await asUser(A, 'delete from public.clients where id = $1', [clientA]));
check('job, then client, can be deleted', (await asUser(A, 'delete from public.jobs where id = $1', [jobA])).count === 1
  && (await asUser(A, 'delete from public.clients where id = $1', [clientA])).count === 1);
await admin('delete from public.companies where id = $1', [companyB]);
const leftovers = await admin('select (select count(*) from public.clients where company_id = $1) + (select count(*) from public.jobs where company_id = $1) + (select count(*) from public.memberships where company_id = $1) as n', [companyB]);
check('deleting a company removes its clients, jobs and memberships', Number(leftovers[0].n) === 0, leftovers);

// --- Late joiner -------------------------------------------------------------
check('C can still create its own company', Boolean((await asUser(C, "select public.create_company('Firma C') as id")).rows?.[0]?.id));

console.log(failures === 0 ? '\nAll RLS checks passed.' : `\n${failures} check(s) FAILED.`);
process.exit(failures === 0 ? 0 : 1);
