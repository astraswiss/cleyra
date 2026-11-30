import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { Icon } from '@/components/Icon';
import { colors, spacing } from '@/theme';

type SelectFieldProps = {
  label: string;
  value: string | null;
  placeholder?: string;
  onPress: () => void;
};

// A row of a ListGroup that looks like a field but opens a picker.
export function SelectField({ label, value, placeholder, onPress }: SelectFieldProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${label}: ${value ?? placeholder ?? ''}`}
      onPress={onPress}
      style={({ pressed }) => [styles.row, pressed && styles.pressed]}
    >
      <View style={styles.texts}>
        <AppText variant="caption" muted>
          {label}
        </AppText>
        <AppText muted={!value} numberOfLines={1}>
          {value ?? placeholder}
        </AppText>
      </View>
      <Icon name="chevron-right" size={20} color={colors.textMuted} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm + spacing.xs,
  },
  pressed: { backgroundColor: colors.surfaceMuted },
  texts: { flex: 1 },
});
