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

// Creates the company and makes the current user its owner (database function).
// "already_member" means the company already exists (e.g. a retry after a lost
// response), so it counts as success.
export async function createCompany(name: string, address: string) {
  const { error } = await supabase.rpc('create_company', {
    company_name: name,
    company_address: address,
  });
  if (error && error.message !== 'already_member') throw error;
}
