import { createCompany } from '@/features/company/api';
import type { Draft } from '@/features/onboarding/OnboardingDraft';
import { updateProfile } from '@/features/profile/api';
import { ValidationError } from '@/lib/errors';
import type { Language } from '@/lib/i18n';

// Saves name + language, then creates the company (which makes the user its owner).
// Safe to repeat: the profile update is idempotent and create_company accepts a retry.
export async function finishOnboarding(userId: string, draft: Draft, language: Language) {
  const fullName = draft.fullName.trim();
  const companyName = draft.companyName.trim();
  if (!fullName || !companyName) throw new ValidationError('validation.required');

  await updateProfile(userId, { full_name: fullName, language });
  await createCompany(companyName, draft.companyAddress.trim());
}
