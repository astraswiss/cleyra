import { supabase } from '@/lib/supabase';

export async function hasClients(companyId: string) {
  const { data, error } = await supabase.from('clients').select('id').eq('company_id', companyId).limit(1);
  if (error) throw error;
  return data.length > 0;
}
