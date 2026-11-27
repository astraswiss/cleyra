// RLS test against a REAL Supabase project, through the public API (like a hacker would).
// Creates 3 temporary users, tries to cross company borders, then deletes everything.
// Needs EXPO_PUBLIC_SUPABASE_URL + EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY (.env.local)
// and SUPABASE_SECRET_KEY (.env.test.local, never committed, never EXPO_PUBLIC_).
// Run with: npm run test:rls:api
import { createClient } from '@supabase/supabase-js';
import { randomUUID } from 'node:crypto';

const url = process.env.EXPO_PUBLIC_SUPABASE_URL;
const publishableKey = process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
const secretKey = process.env.SUPABASE_SECRET_KEY;
if (!url || !publishableKey || !secretKey) {
  console.error('Missing EXPO_PUBLIC_SUPABASE_URL, EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY or SUPABASE_SECRET_KEY.');
  process.exit(1);
}

const noSession = { auth: { persistSession: false, autoRefreshToken: false } };
const admin = createClient(url, secretKey, noSession);
const anon = createClient(url, publishableKey, noSession);

let failures = 0;
function check(name, ok, detail) {
  if (!ok) failures += 1;
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${name}${ok || !detail ? '' : `  -> ${JSON.stringify(detail)}`}`);
}

const run = randomUUID().slice(0, 8);
const users = {};
const companies = [];

async function createUser(name) {
  const email = `rls-test-${run}-${name}@example.com`;
  const password = randomUUID();
  const { data, error } = await admin.auth.admin.createUser({ email, password, email_confirm: true });
  if (error) throw error;
  const client = createClient(url, publishableKey, noSession);
  const signIn = await client.auth.signInWithPassword({ email, password });
  if (signIn.error) throw signIn.error;
  users[name] = { id: data.user.id, client };
  return users[name];
}

try {
  const a = await createUser('a');
  const b = await createUser('b');
  const c = await createUser('c'); // no membership

  const profile = await a.client.from('profiles').select('id').eq('id', a.id);
  check('new user has a profile', profile.data?.length === 1, profile);

  const companyA = (await a.client.rpc('create_company', { company_name: `RLS test A ${run}` })).data;
  const companyB = (await b.client.rpc('create_company', { company_name: `RLS test B ${run}` })).data;
  companies.push(companyA, companyB);
  check('A and B create their companies', Boolean(companyA && companyB));
  check('A cannot create a second company',
    Boolean((await a.client.rpc('create_company', { company_name: 'Again' })).error));

  const clientA = (await a.client.from('clients').insert({ company_id: companyA, contact_name: 'Kunde A' }).select().single()).data;
  const clientB = (await b.client.from('clients').insert({ company_id: companyB, contact_name: 'Kunde B' }).select().single()).data;
  const job = { title: 'Reinigung', date: '2026-12-01' };
  const jobB = (await b.client.from('jobs').insert({ ...job, company_id: companyB, client_id: clientB?.id }).select().single()).data;
  check('owners create clients and jobs', Boolean(clientA && clientB && jobB));

  for (const table of ['companies', 'clients', 'jobs', 'memberships', 'profiles']) {
    const { data, error } = await a.client.from(table).select('*');
    const foreign = (data ?? []).filter((row) =>
      [row.company_id, row.id, row.user_id].some((v) => v && [companyB, clientB?.id, jobB?.id, b.id].includes(v)));
    check(`A reads no rows of B in ${table}`, !error && foreign.length === 0, error ?? foreign);
  }

  await a.client.from('clients').update({ contact_name: 'hacked' }).eq('id', clientB?.id);
  await a.client.from('jobs').delete().eq('id', jobB?.id);
  await a.client.from('companies').update({ name: 'hacked' }).eq('id', companyB);
  const stillB = await admin.from('clients').select('contact_name').eq('id', clientB?.id).single();
  const jobStill = await admin.from('jobs').select('id').eq('id', jobB?.id);
  const companyStill = await admin.from('companies').select('name').eq('id', companyB).single();
  check('A cannot change or delete B data',
    stillB.data?.contact_name === 'Kunde B' && jobStill.data?.length === 1 && companyStill.data?.name !== 'hacked');

  check('A cannot insert a client into company B',
    Boolean((await a.client.from('clients').insert({ company_id: companyB, contact_name: 'Fake' })).error));
  check('A cannot link a job to client B',
    Boolean((await a.client.from('jobs').insert({ ...job, company_id: companyA, client_id: clientB?.id })).error));

  for (const [role, target] of [['owner', companyA], ['employee', companyB]]) {
    const { error } = await c.client.from('memberships').insert({ company_id: target, user_id: c.id, role });
    check(`user without membership cannot make itself ${role}`, Boolean(error));
  }
  check('owner cannot add members directly',
    Boolean((await a.client.from('memberships').insert({ company_id: companyA, user_id: c.id, role: 'employee' })).error));

  for (const table of ['companies', 'clients', 'jobs', 'memberships', 'profiles']) {
    const { data, error } = await anon.from(table).select('*');
    check(`not logged in: no access to ${table}`, Boolean(error) || data.length === 0, data);
  }
  check('not logged in: cannot call create_company',
    Boolean((await anon.rpc('create_company', { company_name: 'X' })).error));
} catch (error) {
  failures += 1;
  console.error('Test stopped:', error.message ?? error);
} finally {
  // Clean up: companies cascade to clients/jobs/memberships, users cascade to profiles.
  const ids = companies.filter(Boolean);
  if (ids.length) await admin.from('companies').delete().in('id', ids);
  for (const { id } of Object.values(users)) await admin.auth.admin.deleteUser(id);
}

console.log(failures === 0 ? '\nAll API RLS checks passed.' : `\n${failures} check(s) FAILED.`);
process.exit(failures === 0 ? 0 : 1);
