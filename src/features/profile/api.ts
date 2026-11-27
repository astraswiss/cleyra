import type { Language } from '@/lib/i18n';
import { supabase } from '@/lib/supabase';

export type Profile = {
  id: string;
  full_name: string | null;
  language: string;
};

export async function fetchProfile(userId: string): Promise<Profile | null> {
  const { data, error } = await supabase
    .from('profiles')
    .select('id, full_name, language')
    .eq('id', userId)
    .maybeSingle();
  if (error) throw error;
  return data;
}

// The profile row is created by a database trigger at sign-up, so this is always an update.
export async function updateProfile(userId: string, changes: { full_name?: string; language?: Language }) {
  const { error } = await supabase.from('profiles').update(changes).eq('id', userId).select('id').single();
  if (error) throw error;
}
