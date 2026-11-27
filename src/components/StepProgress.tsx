import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { colors, radius, spacing } from '@/theme';

// "Step 2 of 3" with a bar per step.
export function StepProgress({ current, total }: { current: number; total: number }) {
  const { t } = useTranslation();

  return (
    <View style={styles.container}>
      <View style={styles.bars}>
        {Array.from({ length: total }, (_, index) => (
          <View key={index} style={[styles.bar, index < current && styles.done]} />
        ))}
      </View>
      <AppText variant="caption" muted>
        {t('onboarding.progress', { current, total })}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: spacing.sm },
  bars: { flexDirection: 'row', gap: spacing.xs },
  bar: { flex: 1, height: 6, borderRadius: radius.pill, backgroundColor: colors.border },
  done: { backgroundColor: colors.accent },
});
