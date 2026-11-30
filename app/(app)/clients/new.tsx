import { useCallback } from 'react';
import { useTranslation } from 'react-i18next';

import { BackButton } from '@/components/BackButton';
import { Screen } from '@/components/Screen';
import { TopBar } from '@/components/TopBar';
import { useCompanyId } from '@/features/auth/AuthProvider';
import { addClient, type ClientValues } from '@/features/clients/api';
import { ClientForm } from '@/features/clients/ClientForm';
import { emptyDraft } from '@/features/clients/draft';
import { goBackOr } from '@/lib/navigation';

export default function NewClientScreen() {
  const { t } = useTranslation();
  const companyId = useCompanyId();
  const save = useCallback(
    async (values: ClientValues) => {
      await addClient(companyId, values);
      goBackOr('/clients');
    },
    [companyId],
  );

  return (
    <Screen header={<TopBar title={t('clients.newTitle')} left={<BackButton fallback="/clients" />} />}>
      <ClientForm initial={emptyDraft} onSave={save} />
    </Screen>
  );
}
