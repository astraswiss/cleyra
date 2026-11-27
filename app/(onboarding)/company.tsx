import { Redirect, router } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { TextField } from '@/components/TextField';
import { useOnboardingDraft } from '@/features/onboarding/OnboardingDraft';
import { OnboardingStep } from '@/features/onboarding/OnboardingStep';
import type { MessageKey } from '@/lib/errors';

export default function CompanyStep() {
  const { t } = useTranslation();
  const { draft, update } = useOnboardingDraft();
  const [error, setError] = useState<MessageKey | null>(null);

  // Opened directly (e.g. page reload on web): start from the first question.
  if (!draft.fullName.trim()) return <Redirect href="/name" />;

  const next = () => {
    if (!draft.companyName.trim()) return setError('validation.required');
    setError(null);
    router.push('/language');
  };

  return (
    <OnboardingStep step={2} title={t('onboarding.companyTitle')} onNext={next} error={error}>
      <TextField
        label={t('onboarding.companyName')}
        value={draft.companyName}
        onChangeText={(companyName) => update({ companyName })}
        autoComplete="organization"
        textContentType="organizationName"
        maxLength={200}
        returnKeyType="next"
      />
      <TextField
        label={t('onboarding.companyAddress')}
        placeholder={t('onboarding.companyAddressPlaceholder')}
        value={draft.companyAddress}
        onChangeText={(companyAddress) => update({ companyAddress })}
        autoComplete="street-address"
        textContentType="fullStreetAddress"
        maxLength={500}
        returnKeyType="next"
        onSubmitEditing={next}
      />
    </OnboardingStep>
  );
}
