import type { Address } from '@/lib/address';
import { supabase } from '@/lib/supabase';

export type JobSummary = {
  id: string;
  title: string;
  date: string;
  start_time: string | null;
  client: Address & { display_name: string };
};

export type JobValues = {
  client_id: string;
  title: string;
  date: string;
  start_time: string | null;
  duration_minutes: number | null;
  notes: string | null;
};

export type Job = JobValues & {
  id: string;
  client: JobSummary['client'] & { contact_name: string | null; company_name: string | null };
};

const clientAddress = 'display_name, street, postal_code, city';

const pageSize = 1000; // Supabase returns at most this many rows per request

// Jobs of the company between two dates (inclusive), in chronological order.
// Loads in pages: a busy company can have more than 1000 jobs in a month.
export async function fetchJobsBetween(companyId: string, from: string, to: string) {
  const jobs: JobSummary[] = [];
  for (let start = 0; ; start += pageSize) {
    const { data, error } = await supabase
      .from('jobs')
      .select(`id, title, date, start_time, client:clients(${clientAddress})`)
      .eq('company_id', companyId)
      .gte('date', from)
      .lte('date', to)
      .order('date')
      .order('start_time', { nullsFirst: false })
      .order('created_at')
      .order('id') // a fixed order, so pages never overlap
      .range(start, start + pageSize - 1);
    if (error) throw error;
    // Each job has exactly one client, so "client" is an object (the untyped client assumes a list).
    jobs.push(...(data as unknown as JobSummary[]));
    if (data.length < pageSize) return jobs;
  }
}

// null when the job does not exist (or belongs to another company).
export async function fetchJob(id: string) {
  const { data, error } = await supabase
    .from('jobs')
    .select(
      `id, client_id, title, date, start_time, duration_minutes, notes,
       client:clients(${clientAddress}, contact_name, company_name)`,
    )
    .eq('id', id)
    .maybeSingle();
  if (error && error.code !== '22P02') throw error; // 22P02: the id in the link is not a valid id
  return data as unknown as Job | null;
}

export async function addJob(companyId: string, values: JobValues) {
  const { data, error } = await supabase
    .from('jobs')
    .insert({ ...values, company_id: companyId })
    .select('id')
    .single();
  if (error) throw error;
  return data.id as string;
}

export async function updateJob(id: string, values: JobValues) {
  // .single() makes the update fail if the job no longer exists.
  const { error } = await supabase.from('jobs').update(values).eq('id', id).select('id').single();
  if (error) throw error;
}

export async function deleteJob(id: string) {
  const { error } = await supabase.from('jobs').delete().eq('id', id);
  if (error) throw error;
}
