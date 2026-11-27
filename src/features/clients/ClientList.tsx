import { router } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { FlatList, StyleSheet } from 'react-native';

import { AppText } from '@/components/AppText';
import { Card } from '@/components/Card';
import { ListRow } from '@/components/ListRow';
import type { Client } from '@/features/clients/api';
import { contactLine } from '@/features/clients/draft';
import { formatAddress } from '@/lib/address';
import { spacing } from '@/theme';

type ClientListProps = {
  /** All clients, or null while the first load is running or has failed. */
  total: number | null;
  clients: Client[];
  query: string;
};

export function ClientList({ total, clients, query }: ClientListProps) {
  const { t } = useTranslation();

  return (
    <FlatList
      data={clients}
      keyExtractor={(client) => client.id}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
      renderItem={({ item }) => (
        <ListRow
          title={item.display_name}
          subtitle={[contactLine(item), formatAddress(item) || item.phone].filter(Boolean).join(' · ')}
          onPress={() => router.push({ pathname: '/clients/[id]', params: { id: item.id } })}
        />
      )}
      ListEmptyComponent={
        total === 0 ? (
          <Card title={t('clients.emptyTitle')} text={t('clients.emptyText')} />
        ) : total ? (
          <AppText muted>{t('clients.noResults', { query: query.trim() })}</AppText>
        ) : undefined
      }
    />
  );
}

const styles = StyleSheet.create({
  content: { paddingVertical: spacing.md, gap: spacing.sm },
});
