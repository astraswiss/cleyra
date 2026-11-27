import type { CompanyValues } from '@/features/company/api';
import { ValidationError } from '@/lib/errors';

// What the settings form edits: every field as text.
export type SettingsDraft = {
  name: string;
  street: string;
  postal_code: string;
  city: string;
  fullName: string;
};

export function toDraft(company: CompanyValues, fullName: string | null): SettingsDraft {
  return {
    name: company.name,
    street: company.street ?? '',
    postal_code: company.postal_code ?? '',
    city: company.city ?? '',
    fullName: fullName ?? '',
  };
}

// Validates and cleans the form: company name and own name are required, the address is not.
export function toValues(draft: SettingsDraft) {
  const name = draft.name.trim();
  if (!name) throw new ValidationError('validation.companyNameRequired');
  const fullName = draft.fullName.trim();
  if (!fullName) throw new ValidationError('validation.ownerNameRequired');
  const optional = (value: string) => value.trim() || null;
  const company: CompanyValues = {
    name,
    street: optional(draft.street),
    postal_code: optional(draft.postal_code),
    city: optional(draft.city),
  };
  return { company, fullName };
}
