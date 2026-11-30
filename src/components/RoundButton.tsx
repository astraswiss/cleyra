import type { ReactNode } from 'react';
import { Pressable, StyleSheet } from 'react-native';

import { colors, controlSize, radius, shadow, spacing } from '@/theme';

type RoundButtonProps = {
  /** Read by screen readers. */
  label: string;
  onPress: () => void;
  /** An icon, an initial or a very short word (the button then becomes a pill). */
  children: ReactNode;
  size?: keyof typeof controlSize;
  disabled?: boolean;
};

// White floating button: menu, back, search, close.
export function RoundButton({ label, onPress, children, size = 'bar', disabled = false }: RoundButtonProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        { minWidth: controlSize[size], height: controlSize[size] },
        disabled && styles.disabled,
        pressed && styles.pressed,
      ]}
    >
      {children}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.xs,
    borderRadius: radius.pill,
    backgroundColor: colors.surface,
    boxShadow: shadow.floating,
  },
  disabled: { opacity: 0.4 },
  pressed: { backgroundColor: colors.surfaceMuted },
});
