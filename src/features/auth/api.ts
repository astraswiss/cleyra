import i18n from 'i18next';

import { ValidationError } from '@/lib/errors';
import { supabase } from '@/lib/supabase';

export const minPasswordLength = 8;

function cleanEmail(email: string) {
  const trimmed = email.trim();
  if (!/^\S+@\S+\.\S+$/.test(trimmed)) throw new ValidationError('validation.emailInvalid');
  return trimmed;
}

export async function signIn(email: string, password: string) {
  const address = cleanEmail(email);
  if (!password) throw new ValidationError('validation.required');
  const { error } = await supabase.auth.signInWithPassword({ email: address, password });
  if (error) throw error;
}

// Returns needsConfirmation = true when the project requires email confirmation (no session yet).
export async function signUp(email: string, password: string) {
  const address = cleanEmail(email);
  if (password.length < minPasswordLength) throw new ValidationError('validation.passwordTooShort');
  const { data, error } = await supabase.auth.signUp({
    email: address,
    password,
    // The database trigger copies this into profiles.language.
    options: { data: { language: i18n.language } },
  });
  if (error) throw error;
  return { needsConfirmation: !data.session };
}

export async function signOut() {
  const { error } = await supabase.auth.signOut();
  if (error) throw error;
}
