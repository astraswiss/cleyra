import { router } from 'expo-router';
import { useTranslation } from 'react-i18next';

import { AppText } from '@/components/AppText';
import { Button } from '@/components/Button';
import { Screen } from '@/components/Screen';

// A link that leads nowhere (mostly on web). "/" then redirects to the right place.
export default function NotFoundScreen() {
  const { t } = useTranslation();

  return (
    <Screen narrow>
      <AppText variant="title">{t('errors.pageNotFound')}</AppText>
      <Button label={t('errors.goHome')} onPress={() => router.replace('/')} />
    </Screen>
  );
}
