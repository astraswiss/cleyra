import { supabase } from '@/lib/supabase';

export type Membership = {
  company_id: string;
  role: 'owner' | 'employee';
};

export async function fetchMembership(userId: string): Promise<Membership | null> {
  const { data, error } = await supabase
    .from('memberships')
    .select('company_id, role')
    .eq('user_id', userId)
    .limit(1)
    .maybeSingle();
  if (error) throw error;
  return data;
}

export type CompanyValues = {
  name: string;
  street: string | null;
  postal_code: string | null;
  city: string | null;
};

export async function fetchCompany(companyId: string): Promise<CompanyValues> {
  const { data, error } = await supabase
    .from('companies')
    .select('name, street, postal_code, city')
    .eq('id', companyId)
    .single();
  if (error) throw error;
  return data;
}

// Only the owner may do this (row level security).
export async function updateCompany(companyId: string, values: CompanyValues) {
  const { error } = await supabase.from('companies').update(values).eq('id', companyId).select('id').single();
  if (error) throw error;
}

// Creates the company and makes the current user its owner (database function).
// "already_member" means the company already exists (e.g. a retry after a lost
// response), so it counts as success.
// Empty address parts are stored as empty (null) by the database function.
export async function createCompany(name: string, address: { street: string; postal_code: string; city: string }) {
  const { error } = await supabase.rpc('create_company', {
    company_name: name,
    company_street: address.street,
    company_postal_code: address.postal_code,
    company_city: address.city,
  });
  if (error && error.message !== 'already_member') throw error;
}
