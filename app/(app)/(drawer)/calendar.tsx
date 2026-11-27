import { useTranslation } from 'react-i18next';

import { ComingSoonScreen } from '@/components/ComingSoonScreen';

// Built in step 8.
export default function CalendarScreen() {
  const { t } = useTranslation();
  return <ComingSoonScreen title={t('nav.calendar')} />;
}
