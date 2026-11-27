import { useCallback } from 'react';
import { useTranslation } from 'react-i18next';

import { AppText } from '@/components/AppText';
import { BackButton } from '@/components/BackButton';
import { Screen } from '@/components/Screen';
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
    <Screen>
      <BackButton fallback="/clients" />
      <AppText variant="title">{t('clients.newTitle')}</AppText>
      <ClientForm initial={emptyDraft} onSave={save} />
    </Screen>
  );
}
