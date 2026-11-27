import type { Address } from '@/lib/address';
import { ValidationError } from '@/lib/errors';
import { supabase } from '@/lib/supabase';

export type ClientValues = Address & {
  contact_name: string | null;
  company_name: string | null;
  phone: string | null;
  email: string | null;
  notes: string | null;
};

/** display_name is computed by the database: the company if there is one, otherwise the person. */
export type Client = ClientValues & { id: string; display_name: string };

const fields = 'id, display_name, contact_name, company_name, street, postal_code, city, phone, email, notes';
const pageSize = 1000; // Supabase returns at most this many rows per request

// All clients of the company, by name. Loads in pages so none are silently cut off.
export async function fetchClients(companyId: string) {
  const clients: Client[] = [];
  for (let from = 0; ; from += pageSize) {
    const { data, error } = await supabase
      .from('clients')
      .select(fields)
      .eq('company_id', companyId)
      .order('display_name')
      .order('id')
      .range(from, from + pageSize - 1);
    if (error) throw error;
    clients.push(...data);
    if (data.length < pageSize) return clients;
  }
}

// null when the client does not exist (or belongs to another company).
export async function fetchClient(id: string): Promise<Client | null> {
  const { data, error } = await supabase.from('clients').select(fields).eq('id', id).maybeSingle();
  if (error && error.code !== '22P02') throw error; // 22P02: the id in the link is not a valid id
  return data;
}

export async function hasClients(companyId: string) {
  const { data, error } = await supabase.from('clients').select('id').eq('company_id', companyId).limit(1);
  if (error) throw error;
  return data.length > 0;
}

export async function addClient(companyId: string, values: ClientValues) {
  const { error } = await supabase.from('clients').insert({ ...values, company_id: companyId });
  if (error) throw error;
}

export async function updateClient(id: string, values: ClientValues) {
  // .single() makes the update fail if the client no longer exists.
  const { error } = await supabase.from('clients').update(values).eq('id', id).select('id').single();
  if (error) throw error;
}

export async function deleteClient(id: string) {
  const { error } = await supabase.from('clients').delete().eq('id', id);
  // 23503: the database refuses to delete a client that still has jobs.
  if (error?.code === '23503') throw new ValidationError('validation.clientHasJobs');
  if (error) throw error;
}
