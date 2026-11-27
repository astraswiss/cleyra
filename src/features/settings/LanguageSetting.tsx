import { useCallback } from 'react';
import { useTranslation } from 'react-i18next';

import { AppText } from '@/components/AppText';
import { FormError } from '@/components/FormError';
import { LanguagePicker } from '@/components/LanguagePicker';
import { useAuth, useSignedIn } from '@/features/auth/AuthProvider';
import { updateProfile } from '@/features/profile/api';
import { defaultLanguage, isLanguage, setLanguage, type Language } from '@/lib/i18n';
import { useAsyncAction } from '@/lib/useAsyncAction';

// Choosing a language switches the app at once and saves it in the profile.
export function LanguageSetting() {
  const { t, i18n } = useTranslation();
  const { userId } = useSignedIn();
  const { refresh } = useAuth();
  const current = isLanguage(i18n.language) ? i18n.language : defaultLanguage;

  const change = useAsyncAction(
    useCallback(
      async (next: Language) => {
        if (next === current) return;
        await setLanguage(next);
        try {
          await updateProfile(userId, { language: next });
        } catch (error) {
          await setLanguage(current); // not saved: go back, so app and profile stay equal
          throw error;
        }
        refresh().catch(() => {}); // in the background; the language is already saved
      },
      [current, userId, refresh],
    ),
  );

  return (
    <>
      <AppText variant="heading" accessibilityRole="header">
        {t('settings.language')}
      </AppText>
      <LanguagePicker value={current} onChange={(language) => change.run(language)} />
      <FormError messageKey={change.error} />
    </>
  );
}
