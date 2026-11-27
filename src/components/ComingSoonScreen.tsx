import { useTranslation } from 'react-i18next';

import { AppText } from '@/components/AppText';
import { Card } from '@/components/Card';
import { MenuButton } from '@/components/MenuButton';
import { Screen } from '@/components/Screen';

// Temporary content for a section that is built in a later step.
export function ComingSoonScreen({ title }: { title: string }) {
  const { t } = useTranslation();

  return (
    <Screen>
      <MenuButton />
      <AppText variant="title">{title}</AppText>
      <Card title={t('common.comingSoonTitle')} text={t('common.comingSoonText')} />
    </Screen>
  );
}
