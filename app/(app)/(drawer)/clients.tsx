import { useTranslation } from 'react-i18next';

import { ComingSoonScreen } from '@/components/ComingSoonScreen';

// Built in step 6.
export default function ClientsScreen() {
  const { t } = useTranslation();
  return <ComingSoonScreen title={t('nav.clients')} />;
}
