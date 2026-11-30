import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { spacing } from '@/theme';

// Centred message of a screen that has nothing to show yet.
export function EmptyState({ title, text }: { title: string; text: string }) {
  return (
    <View style={styles.empty}>
      <AppText variant="title" accessibilityRole="header" style={styles.center}>
        {title}
      </AppText>
      <AppText muted style={styles.center}>
        {text}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  empty: { gap: spacing.sm, paddingVertical: spacing.xxl },
  center: { textAlign: 'center' },
});
