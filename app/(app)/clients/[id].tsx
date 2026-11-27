import { useLocalSearchParams } from 'expo-router';
import { useCallback } from 'react';
import { useTranslation } from 'react-i18next';

import { AppText } from '@/components/AppText';
import { BackButton } from '@/components/BackButton';
import { Button } from '@/components/Button';
import { FormError } from '@/components/FormError';
import { LoadingView } from '@/components/LoadingView';
import { Screen } from '@/components/Screen';
import { fetchClient, updateClient, type ClientValues } from '@/features/clients/api';
import { ClientForm } from '@/features/clients/ClientForm';
import { DeleteClient } from '@/features/clients/DeleteClient';
import { toDraft } from '@/features/clients/draft';
import { goBackOr } from '@/lib/navigation';
import { useFocusQuery } from '@/lib/useFocusQuery';

const backToList = () => goBackOr('/clients');

// Edit (or delete) one client.
export default function ClientScreen() {
  const { t } = useTranslation();
  const { id } = useLocalSearchParams<{ id: string }>();
  // Wrapped in an object to tell "not found" (client: null) apart from "not loaded yet".
  const load = useCallback(async () => ({ client: await fetchClient(id) }), [id]);
  const { data, error, loading, reload } = useFocusQuery(load);
  const save = useCallback(
    async (values: ClientValues) => {
      await updateClient(id, values);
      backToList();
    },
    [id],
  );
  const client = data?.client;

  return (
    <Screen>
      <BackButton fallback="/clients" />
      <AppText variant="title">{t('clients.editTitle')}</AppText>
      {!data && loading ? <LoadingView /> : null}
      {!data && error ? (
        <>
          <FormError messageKey={error} />
          <Button label={t('common.retry')} variant="secondary" onPress={reload} busy={loading} />
        </>
      ) : null}
      {data && !client ? <AppText muted>{t('clients.notFound')}</AppText> : null}
      {client ? (
        // The key keeps what the user typed when the data reloads in the background.
        <ClientForm key={client.id} initial={toDraft(client)} onSave={save}>
          <DeleteClient client={client} onDeleted={backToList} />
        </ClientForm>
      ) : null}
    </Screen>
  );
}
