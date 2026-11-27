import { useTranslation } from 'react-i18next';

import { ComingSoonScreen } from '@/components/ComingSoonScreen';

// Job detail, built in step 7.
export default function JobScreen() {
  const { t } = useTranslation();
  return <ComingSoonScreen title={t('jobs.detailTitle')} nav="back" />;
}
