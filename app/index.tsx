import { useTranslation } from 'react-i18next';

import { AppText } from '@/components/AppText';
import { Screen } from '@/components/Screen';

// Temporary start screen: replaced by the login redirect in step 3.
export default function StartScreen() {
  const { t } = useTranslation();

  return (
    <Screen>
      <AppText variant="title">{t('app.name')}</AppText>
      <AppText>{t('app.tagline')}</AppText>
      <AppText variant="caption" muted>
        {t('setup.inProgress')}
      </AppText>
    </Screen>
  );
}
