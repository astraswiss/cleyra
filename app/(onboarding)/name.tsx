import { router } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { ListGroup } from '@/components/ListGroup';
import { TextField } from '@/components/TextField';
import { useOnboardingDraft } from '@/features/onboarding/OnboardingDraft';
import { OnboardingStep } from '@/features/onboarding/OnboardingStep';
import type { MessageKey } from '@/lib/errors';

export default function NameStep() {
  const { t } = useTranslation();
  const { draft, update } = useOnboardingDraft();
  const [error, setError] = useState<MessageKey | null>(null);

  const next = () => {
    if (!draft.fullName.trim()) return setError('validation.required');
    setError(null);
    router.push('/company');
  };

  return (
    <OnboardingStep step={1} title={t('onboarding.nameTitle')} onNext={next} error={error}>
      <ListGroup>
        <TextField
          label={t('onboarding.nameLabel')}
          value={draft.fullName}
          onChangeText={(fullName) => update({ fullName })}
          autoComplete="name"
          textContentType="name"
          autoCapitalize="words"
          maxLength={200}
          returnKeyType="next"
          onSubmitEditing={next}
        />
      </ListGroup>
    </OnboardingStep>
  );
}
