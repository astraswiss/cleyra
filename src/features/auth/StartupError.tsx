import { useCallback } from 'react';
import { useTranslation } from 'react-i18next';

import { AppText } from '@/components/AppText';
import { Button } from '@/components/Button';
import { FormError } from '@/components/FormError';
import { Screen } from '@/components/Screen';
import { signOut } from '@/features/auth/api';
import { useAuth } from '@/features/auth/AuthProvider';
import { useAsyncAction } from '@/lib/useAsyncAction';

// Shown when the profile/company of a signed-in user could not be loaded (e.g. offline).
export function StartupError() {
  const { t } = useTranslation();
  const { refresh } = useAuth();
  const retry = useAsyncAction(refresh);
  const logout = useAsyncAction(useCallback(() => signOut(), []));

  return (
    <Screen narrow>
      <AppText variant="heading">{t('errors.loadFailed')}</AppText>
      <AppText muted>{t('errors.network')}</AppText>
      <Button label={t('common.retry')} onPress={retry.run} busy={retry.busy} />
      <Button label={t('auth.logout')} variant="text" onPress={logout.run} busy={logout.busy} />
      <FormError messageKey={logout.error} />
    </Screen>
  );
}
