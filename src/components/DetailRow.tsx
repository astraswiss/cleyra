import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { Icon, type IconName } from '@/components/Icon';
import { colors, spacing } from '@/theme';

type DetailRowProps = {
  icon: IconName;
  label: string;
  value: string;
};

// "Label ... value" row of a detail screen, inside a ListGroup.
export function DetailRow({ icon, label, value }: DetailRowProps) {
  return (
    <View style={styles.row}>
      <Icon name={icon} size={20} color={colors.textMuted} />
      <AppText>{label}</AppText>
      <AppText muted style={styles.value}>
        {value}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    minHeight: 56,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  value: { flex: 1, textAlign: 'right' },
});
