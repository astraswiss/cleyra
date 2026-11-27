import { useTranslation } from 'react-i18next';

import { ComingSoonScreen } from '@/components/ComingSoonScreen';

// Built in step 9.
export default function SettingsScreen() {
  const { t } = useTranslation();
  return <ComingSoonScreen title={t('nav.settings')} />;
}
