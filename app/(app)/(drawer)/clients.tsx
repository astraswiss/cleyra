import { useCallback, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { Button } from '@/components/Button';
import { FormError } from '@/components/FormError';
import { MenuButton } from '@/components/MenuButton';
import { Screen } from '@/components/Screen';
import { TopBar } from '@/components/TopBar';
import { useCompanyId } from '@/features/auth/AuthProvider';
import { fetchClients } from '@/features/clients/api';
import { ClientList } from '@/features/clients/ClientList';
import { ClientsFooter } from '@/features/clients/ClientsFooter';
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
      <TopBar title={t('nav.clients')} left={<MenuButton />} />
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
      footer={<ClientsFooter searchable={!!data?.length} query={query} onQueryChange={setQuery} />}
    >
      <ClientList total={data?.length ?? null} loading={loading} clients={matches} query={query} />
    </Screen>
  );
}
