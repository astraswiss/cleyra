import { ActivityIndicator, Pressable, StyleSheet, Text } from 'react-native';

import { colors, radius, spacing, typography } from '@/theme';

type ButtonProps = {
  label: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'text' | 'danger';
  busy?: boolean;
  disabled?: boolean;
  /** Only as wide as its text, instead of the whole line. */
  inline?: boolean;
};

export function Button({ label, onPress, variant = 'primary', busy = false, disabled = false, inline = false }: ButtonProps) {
  const inactive = disabled || busy;
  const textColor =
    variant === 'primary' ? colors.onAccent : variant === 'danger' ? colors.danger : colors.text;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: inactive, busy }}
      disabled={inactive}
      onPress={onPress}
      style={({ pressed }) => [
        styles.base,
        styles[variant],
        inline && styles.inline,
        inactive && styles.inactive,
        pressed && (variant === 'primary' ? styles.pressedPrimary : styles.pressedLight),
      ]}
    >
      {busy ? (
        <ActivityIndicator color={textColor} />
      ) : (
        <Text style={[styles.label, { color: textColor }, variant === 'text' && styles.textLabel]}>
          {label}
        </Text>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    minHeight: 48,
    paddingHorizontal: spacing.lg,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primary: { backgroundColor: colors.accent },
  secondary: { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border },
  text: { minHeight: 40, paddingHorizontal: spacing.sm },
  danger: { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border },
  inline: { alignSelf: 'flex-start' },
  inactive: { opacity: 0.4 },
  pressedPrimary: { opacity: 0.85 },
  pressedLight: { backgroundColor: colors.surfaceMuted },
  label: { ...typography.body, fontWeight: '600' },
  textLabel: { textDecorationLine: 'underline' },
});
