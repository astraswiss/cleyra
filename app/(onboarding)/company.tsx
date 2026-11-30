import { Redirect, router } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { AddressFields } from '@/components/AddressFields';
import { AppText } from '@/components/AppText';
import { ListGroup } from '@/components/ListGroup';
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
      <ListGroup>
        <TextField
          label={t('onboarding.companyName')}
          value={draft.companyName}
          onChangeText={(companyName) => update({ companyName })}
          autoComplete="organization"
          textContentType="organizationName"
          maxLength={200}
          returnKeyType="next"
        />
      </ListGroup>
      <AppText variant="caption" muted>
        {t('onboarding.companyAddressHint')}
      </AppText>
      <ListGroup>
        <AddressFields value={draft} onChange={update} />
      </ListGroup>
    </OnboardingStep>
  );
}
