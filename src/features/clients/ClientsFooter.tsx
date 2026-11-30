import { router } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';

import { FloatingAction } from '@/components/FloatingAction';
import { Icon } from '@/components/Icon';
import { RoundButton } from '@/components/RoundButton';
import { SearchBar } from '@/components/SearchBar';
import { spacing } from '@/theme';

type ClientsFooterProps = {
  /** false while there is nothing to search. */
  searchable: boolean;
  query: string;
  onQueryChange: (query: string) => void;
};

// Bottom of the clients screen: search button and "new client", or the open search field.
export function ClientsFooter({ searchable, query, onQueryChange }: ClientsFooterProps) {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);

  if (open) {
    return (
      <View style={styles.row}>
        <SearchBar
          label={t('clients.search')}
          placeholder={t('clients.searchPlaceholder')}
          value={query}
          onChangeText={onQueryChange}
          autoFocus
        />
        <RoundButton
          size="action"
          label={t('common.close')}
          onPress={() => {
            onQueryChange('');
            setOpen(false);
          }}
        >
          <Icon name="x" />
        </RoundButton>
      </View>
    );
  }

  return (
    <View style={[styles.row, styles.apart]}>
      {searchable ? (
        <RoundButton size="action" label={t('clients.search')} onPress={() => setOpen(true)}>
          <Icon name="search" />
        </RoundButton>
      ) : (
        <View />
      )}
      <FloatingAction label={t('clients.new')} onPress={() => router.push('/clients/new')} />
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, pointerEvents: 'box-none' },
  apart: { justifyContent: 'space-between' },
});
