import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { controlSize, spacing } from '@/theme';

type TopBarProps = {
  title?: string;
  left?: ReactNode;
  right?: ReactNode;
  /** Room kept on both sides, so the title stays centred: wider next to a text button. */
  sides?: 'icon' | 'text';
};

// Top of a screen: menu or back on the left, small title in the middle.
export function TopBar({ title, left, right, sides = 'icon' }: TopBarProps) {
  return (
    <View style={styles.bar}>
      <View style={[styles.side, styles[sides]]}>{left}</View>
      <AppText accessibilityRole="header" numberOfLines={2} style={styles.title}>
        {title}
      </AppText>
      <View style={[styles.side, styles[sides], styles.right]}>{right}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  bar: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, minHeight: controlSize.bar },
  // Both sides share the free space equally.
  side: { flexGrow: 1, flexBasis: 0, alignItems: 'flex-start' },
  icon: { minWidth: controlSize.bar },
  text: { minWidth: 72 }, // fits "Heute" / "Oggi"
  right: { alignItems: 'flex-end' },
  title: { flexShrink: 1, textAlign: 'center', fontWeight: '600' },
});
