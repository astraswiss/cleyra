import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { colors, radius, spacing } from '@/theme';

type CardProps = {
  title: string;
  text?: string;
  /** Small muted text next to the title, e.g. a date. */
  aside?: string;
  children?: ReactNode;
};

// Grey box with a title: empty states, notices and the home "messages".
export function Card({ title, text, aside, children }: CardProps) {
  return (
    <View style={styles.card}>
      <View style={styles.heading}>
        <AppText variant="heading" accessibilityRole="header">
          {title}
        </AppText>
        {aside ? (
          <AppText variant="caption" muted>
            {aside}
          </AppText>
        ) : null}
      </View>
      {text ? <AppText muted>{text}</AppText> : null}
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: spacing.sm,
    padding: spacing.md,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  heading: { flexDirection: 'row', alignItems: 'baseline', gap: spacing.sm },
});
