import { supabase } from '@/lib/supabase';

export type JobSummary = {
  id: string;
  title: string;
  date: string;
  start_time: string | null;
  client: { name: string; address: string | null };
};

// Jobs of the company between two dates (inclusive), in chronological order.
export async function fetchJobsBetween(companyId: string, from: string, to: string) {
  const { data, error } = await supabase
    .from('jobs')
    .select('id, title, date, start_time, client:clients(name, address)')
    .eq('company_id', companyId)
    .gte('date', from)
    .lte('date', to)
    .order('date')
    .order('start_time', { nullsFirst: false })
    .order('created_at');
  if (error) throw error;
  // Each job has exactly one client, so "client" is an object (the untyped client assumes a list).
  return data as unknown as JobSummary[];
}
