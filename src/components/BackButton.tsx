import type { Href } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';

import { Button } from '@/components/Button';
import { goBackOr } from '@/lib/navigation';
import { spacing } from '@/theme';

// Top-left "back" of detail screens. `fallback` is used if the screen was opened directly (web link).
export function BackButton({ fallback = '/' }: { fallback?: Href }) {
  const { t } = useTranslation();

  return (
    <View style={styles.back}>
      <Button label={t('common.back')} variant="text" onPress={() => goBackOr(fallback)} />
    </View>
  );
}

const styles = StyleSheet.create({
  back: { alignSelf: 'flex-start', marginLeft: -spacing.sm },
});
