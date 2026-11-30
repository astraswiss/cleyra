import { router } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { FlatList, StyleSheet } from 'react-native';

import { AppText } from '@/components/AppText';
import { EmptyState } from '@/components/EmptyState';
import { ListRow } from '@/components/ListRow';
import { LoadingView } from '@/components/LoadingView';
import { useBarsPadding } from '@/components/Screen';
import type { Client } from '@/features/clients/api';
import { contactLine } from '@/features/clients/draft';
import { formatAddress } from '@/lib/address';
import { spacing } from '@/theme';

type ClientListProps = {
  /** All clients, or null while the first load is running or has failed. */
  total: number | null;
  loading: boolean;
  clients: Client[];
  query: string;
};

export function ClientList({ total, loading, clients, query }: ClientListProps) {
  const { t } = useTranslation();
  const barsPadding = useBarsPadding();

  const empty = () => {
    if (total === 0) return <EmptyState title={t('clients.emptyTitle')} text={t('clients.emptyText')} />;
    if (total) return <AppText muted>{t('clients.noResults', { query: query.trim() })}</AppText>;
    return loading ? <LoadingView /> : undefined;
  };

  return (
    <FlatList
      data={clients}
      keyExtractor={(client) => client.id}
      contentContainerStyle={[styles.content, barsPadding]}
      keyboardShouldPersistTaps="handled"
      renderItem={({ item }) => (
        <ListRow
          icon={item.company_name ? 'briefcase' : 'user'}
          title={item.display_name}
          subtitle={[contactLine(item), formatAddress(item) || item.phone].filter(Boolean).join(' · ')}
          onPress={() => router.push({ pathname: '/clients/[id]', params: { id: item.id } })}
        />
      )}
      ListEmptyComponent={empty()}
    />
  );
}

const styles = StyleSheet.create({
  content: { gap: spacing.xs },
});
