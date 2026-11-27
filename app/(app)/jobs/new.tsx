import { useTranslation } from 'react-i18next';

import { ComingSoonScreen } from '@/components/ComingSoonScreen';

// Built in step 7.
export default function NewJobScreen() {
  const { t } = useTranslation();
  return <ComingSoonScreen title={t('jobs.newTitle')} nav="back" />;
}
