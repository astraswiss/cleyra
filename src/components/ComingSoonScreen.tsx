import { useTranslation } from 'react-i18next';

import { AppText } from '@/components/AppText';
import { BackButton } from '@/components/BackButton';
import { Card } from '@/components/Card';
import { MenuButton } from '@/components/MenuButton';
import { Screen } from '@/components/Screen';

// Temporary content for a screen that is built in a later step.
// "menu" for sections of the side menu, "back" for detail screens.
export function ComingSoonScreen({ title, nav = 'menu' }: { title: string; nav?: 'menu' | 'back' }) {
  const { t } = useTranslation();

  return (
    <Screen>
      {nav === 'menu' ? <MenuButton /> : <BackButton />}
      <AppText variant="title">{title}</AppText>
      <Card title={t('common.comingSoonTitle')} text={t('common.comingSoonText')} />
    </Screen>
  );
}
