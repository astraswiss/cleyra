import { router } from 'expo-router';
import { useCallback, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { AppText } from '@/components/AppText';
import { Button } from '@/components/Button';
import { FormError } from '@/components/FormError';
import { LoadingView } from '@/components/LoadingView';
import { MenuButton } from '@/components/MenuButton';
import { Screen } from '@/components/Screen';
import { TextField } from '@/components/TextField';
import { useCompanyId } from '@/features/auth/AuthProvider';
import { fetchClients } from '@/features/clients/api';
import { ClientList } from '@/features/clients/ClientList';
import { filterClients } from '@/features/clients/search';
import { useFocusQuery } from '@/lib/useFocusQuery';

export default function ClientsScreen() {
  const { t } = useTranslation();
  const companyId = useCompanyId();
  const load = useCallback(() => fetchClients(companyId), [companyId]);
  const { data, error, loading, reload } = useFocusQuery(load);
  const [query, setQuery] = useState('');
  const matches = useMemo(() => filterClients(data ?? [], query), [data, query]);

  const header = (
    <>
      <MenuButton />
      <AppText variant="title">{t('nav.clients')}</AppText>
      {data?.length ? (
        <TextField
          label={t('clients.search')}
          hideLabel
          placeholder={t('clients.searchPlaceholder')}
          value={query}
          onChangeText={setQuery}
          autoCorrect={false}
          inputMode="search"
        />
      ) : null}
      {error ? (
        <>
          <FormError messageKey={error} />
          <Button label={t('common.retry')} variant="secondary" onPress={reload} busy={loading} />
        </>
      ) : null}
    </>
  );

  return (
    <Screen
      scrollable={false}
      header={header}
      footer={<Button label={t('clients.new')} onPress={() => router.push('/clients/new')} />}
    >
      {!data && loading ? (
        <LoadingView />
      ) : (
        <ClientList total={data?.length ?? null} clients={matches} query={query} />
      )}
    </Screen>
  );
}
