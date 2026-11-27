import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { colors, radius, spacing } from '@/theme';

// Simple box with a title and a short text (e.g. empty states).
export function Card({ title, text }: { title: string; text: string }) {
  return (
    <View style={styles.card}>
      <AppText variant="heading">{title}</AppText>
      <AppText muted>{text}</AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: spacing.sm,
    padding: spacing.lg,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
});
