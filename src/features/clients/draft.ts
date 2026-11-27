import type { Client, ClientValues } from '@/features/clients/api';
import { ValidationError } from '@/lib/errors';

// What the form edits: every field as text.
export type ClientDraft = Record<keyof ClientValues, string>;

export const emptyDraft: ClientDraft = { name: '', address: '', phone: '', email: '', notes: '' };

export function toDraft(client: Client): ClientDraft {
  return {
    name: client.name,
    address: client.address ?? '',
    phone: client.phone ?? '',
    email: client.email ?? '',
    notes: client.notes ?? '',
  };
}

// Validates and cleans the form: trimmed text, empty optional fields become null.
export function toValues(draft: ClientDraft): ClientValues {
  const name = draft.name.trim();
  if (!name) throw new ValidationError('validation.nameRequired');
  const email = draft.email.trim();
  if (email && !/^\S+@\S+\.\S+$/.test(email)) throw new ValidationError('validation.emailInvalid');
  const optional = (value: string) => value.trim() || null;

  return {
    name,
    address: optional(draft.address),
    phone: optional(draft.phone),
    email: email || null,
    notes: optional(draft.notes),
  };
}
