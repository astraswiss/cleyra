import { useCallback, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { FlatList, StyleSheet } from 'react-native';

import { AppText } from '@/components/AppText';
import { Button } from '@/components/Button';
import { FormError } from '@/components/FormError';
import { ListRow } from '@/components/ListRow';
import { LoadingView } from '@/components/LoadingView';
import { TextField } from '@/components/TextField';
import { useCompanyId } from '@/features/auth/AuthProvider';
import { fetchClients, type Client } from '@/features/clients/api';
import { contactLine } from '@/features/clients/draft';
import { filterClients } from '@/features/clients/search';
import { formatAddress } from '@/lib/address';
import { useFocusQuery } from '@/lib/useFocusQuery';
import { spacing } from '@/theme';

// Searchable list of clients inside the client picker.
export function ClientOptions({ onSelect }: { onSelect: (client: Client) => void }) {
  const { t } = useTranslation();
  const companyId = useCompanyId();
  const load = useCallback(() => fetchClients(companyId), [companyId]);
  const { data, error, loading, reload } = useFocusQuery(load);
  const [query, setQuery] = useState('');
  const matches = useMemo(() => filterClients(data ?? [], query), [data, query]);

  if (error) {
    return (
      <>
        <FormError messageKey={error} />
        <Button label={t('common.retry')} variant="secondary" onPress={reload} busy={loading} />
      </>
    );
  }
  if (!data) return <LoadingView />;
  if (data.length === 0) return <AppText muted>{t('jobs.noClients')}</AppText>;

  return (
    <>
      <TextField
        label={t('clients.search')}
        hideLabel
        placeholder={t('clients.searchPlaceholder')}
        value={query}
        onChangeText={setQuery}
        autoCorrect={false}
        inputMode="search"
      />
      <FlatList
        style={styles.list}
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        data={matches}
        keyExtractor={(client) => client.id}
        renderItem={({ item }) => (
          <ListRow
            title={item.display_name}
            subtitle={[contactLine(item), formatAddress(item)].filter(Boolean).join(' · ')}
            onPress={() => onSelect(item)}
          />
        )}
        ListEmptyComponent={<AppText muted>{t('clients.noResults', { query: query.trim() })}</AppText>}
      />
    </>
  );
}

const styles = StyleSheet.create({
  list: { flexGrow: 0, flexShrink: 1 },
  content: { gap: spacing.sm },
});
