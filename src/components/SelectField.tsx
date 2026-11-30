import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { colors, radius, spacing } from '@/theme';

type SelectFieldProps = {
  label: string;
  value: string | null;
  placeholder?: string;
  onPress: () => void;
};

// Looks like a text field, but opens a picker.
export function SelectField({ label, value, placeholder, onPress }: SelectFieldProps) {
  return (
    <View style={styles.field}>
      <AppText variant="caption" style={styles.label}>
        {label}
      </AppText>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${label}: ${value ?? placeholder ?? ''}`}
        onPress={onPress}
        style={({ pressed }) => [styles.input, pressed && styles.pressed]}
      >
        <AppText muted={!value} numberOfLines={1} style={styles.value}>
          {value ?? placeholder}
        </AppText>
        <AppText muted>›</AppText>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  field: { gap: spacing.xs },
  label: { fontWeight: '600' },
  input: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    height: 52,
    paddingHorizontal: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
  },
  pressed: { backgroundColor: colors.surfaceMuted },
  value: { flex: 1 },
});
