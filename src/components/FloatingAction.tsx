import { Pressable, StyleSheet } from 'react-native';

import { AppText } from '@/components/AppText';
import { Icon } from '@/components/Icon';
import { colors, controlSize, radius, shadow, spacing } from '@/theme';

type FloatingActionProps = {
  label: string;
  onPress: () => void;
};

// The main "add" action of a screen: dark pill floating at the bottom right. One per screen.
export function FloatingAction({ label, onPress }: FloatingActionProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      style={({ pressed }) => [styles.pill, pressed && styles.pressed]}
    >
      <Icon name="plus" size={20} color={colors.onAccent} />
      <AppText style={styles.label} numberOfLines={1}>
        {label}
      </AppText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  pill: {
    alignSelf: 'flex-end',
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    height: controlSize.action,
    paddingLeft: spacing.md,
    paddingRight: spacing.lg,
    borderRadius: radius.pill,
    backgroundColor: colors.accent,
    boxShadow: shadow.floating,
  },
  pressed: { opacity: 0.85 },
  label: { color: colors.onAccent, fontWeight: '600' },
});
