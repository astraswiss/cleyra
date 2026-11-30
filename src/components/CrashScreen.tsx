import type { ErrorBoundaryProps } from 'expo-router';
import { useTranslation } from 'react-i18next';

import { AppText } from '@/components/AppText';
import { Button } from '@/components/Button';
import { Screen } from '@/components/Screen';

// Replaces Expo Router's English error page if a screen crashes.
export function CrashScreen({ retry }: ErrorBoundaryProps) {
  const { t } = useTranslation();

  return (
    <Screen narrow>
      <AppText variant="title">{t('errors.crashTitle')}</AppText>
      <AppText muted>{t('errors.generic')}</AppText>
      <Button label={t('common.retry')} onPress={() => void retry()} />
    </Screen>
  );
}
