import type { Client, ClientValues } from '@/features/clients/api';
import { ValidationError } from '@/lib/errors';

// What the form edits: every field as text.
export type ClientDraft = Record<keyof ClientValues, string>;

export const emptyDraft: ClientDraft = {
  contact_name: '',
  company_name: '',
  street: '',
  postal_code: '',
  city: '',
  phone: '',
  email: '',
  notes: '',
};

export function toDraft(client: Client): ClientDraft {
  const draft = { ...emptyDraft };
  for (const key of Object.keys(emptyDraft) as (keyof ClientDraft)[]) draft[key] = client[key] ?? '';
  return draft;
}

// Validates and cleans the form: trimmed text, empty fields become null.
export function toValues(draft: ClientDraft): ClientValues {
  const values = { ...draft } as ClientValues;
  for (const key of Object.keys(draft) as (keyof ClientDraft)[]) values[key] = draft[key].trim() || null;

  if (!values.contact_name && !values.company_name) throw new ValidationError('validation.clientNameRequired');
  if (values.email && !/^\S+@\S+\.\S+$/.test(values.email)) throw new ValidationError('validation.emailInvalid');
  return values;
}

/** Second line under the client name: the person when the title is the company. */
export function contactLine(client: Pick<Client, 'contact_name' | 'company_name'>) {
  return client.company_name ? client.contact_name : null;
}
