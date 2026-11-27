import { Pressable, StyleSheet } from 'react-native';

import { AppText } from '@/components/AppText';
import { colors, radius } from '@/theme';

type AvatarButtonProps = {
  name: string | null | undefined;
  label: string;
  onPress: () => void;
};

// Round button with the user's initial, top right of the home screen.
export function AvatarButton({ name, label, onPress }: AvatarButtonProps) {
  const initial = name?.trim().charAt(0).toUpperCase() || '?';

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      style={({ pressed }) => [styles.avatar, pressed && styles.pressed]}
    >
      <AppText style={styles.initial}>{initial}</AppText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  avatar: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  pressed: { backgroundColor: colors.surfaceActive },
  initial: { fontWeight: '700' },
});
