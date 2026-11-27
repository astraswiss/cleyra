import { Redirect, router } from 'expo-router';
import { useCallback, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { LanguagePicker } from '@/components/LanguagePicker';
import { useSignedIn } from '@/features/auth/AuthProvider';
import { finishOnboarding } from '@/features/onboarding/finishOnboarding';
import { useOnboardingDraft } from '@/features/onboarding/OnboardingDraft';
import { OnboardingStep } from '@/features/onboarding/OnboardingStep';
import { defaultLanguage, isLanguage, setLanguage, type Language } from '@/lib/i18n';
import { useAsyncAction } from '@/lib/useAsyncAction';

export default function LanguageStep() {
  const { t, i18n } = useTranslation();
  const { userId } = useSignedIn();
  const { draft } = useOnboardingDraft();
  const [language, setSelected] = useState<Language>(
    isLanguage(i18n.language) ? i18n.language : defaultLanguage,
  );

  const finish = useAsyncAction(
    useCallback(async () => {
      await finishOnboarding(userId, draft, language);
      router.replace('/done');
    }, [userId, draft, language]),
  );

  if (!draft.fullName.trim() || !draft.companyName.trim()) return <Redirect href="/name" />;

  // The whole interface switches language right away.
  const choose = (next: Language) => {
    setSelected(next);
    void setLanguage(next);
  };

  return (
    <OnboardingStep
      step={3}
      title={t('onboarding.languageTitle')}
      subtitle={t('onboarding.languageText')}
      nextLabel={t('onboarding.finish')}
      onNext={() => finish.run()}
      busy={finish.busy}
      error={finish.error}
    >
      <LanguagePicker value={language} onChange={choose} />
    </OnboardingStep>
  );
}
