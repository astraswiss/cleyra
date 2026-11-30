import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { Icon, type IconName } from '@/components/Icon';
import { useInGroup } from '@/components/ListGroup';
import { colors, radius, spacing } from '@/theme';

type ListRowProps = {
  title: string;
  subtitle?: string | null;
  /** Long lists show an icon on the left; without one the row ends with an arrow. */
  icon?: IconName;
  onPress: () => void;
};

// Flat tappable row of a list: title and optional second line.
export function ListRow({ title, subtitle, icon, onPress }: ListRowProps) {
  const grouped = useInGroup();

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={[title, subtitle].filter(Boolean).join(', ')}
      onPress={onPress}
      style={({ pressed }) => [styles.row, grouped && styles.grouped, pressed && styles.pressed]}
    >
      {icon ? <Icon name={icon} size={20} color={colors.textMuted} /> : null}
      <View style={styles.texts}>
        <AppText numberOfLines={2}>{title}</AppText>
        {subtitle ? (
          <AppText variant="caption" muted numberOfLines={1}>
            {subtitle}
          </AppText>
        ) : null}
      </View>
      {icon ? null : <Icon name="chevron-right" size={20} color={colors.textMuted} />}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    minHeight: 60,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.sm,
    borderRadius: radius.sm,
  },
  grouped: { paddingHorizontal: spacing.md, borderRadius: 0 },
  pressed: { backgroundColor: colors.surfaceMuted },
  texts: { flex: 1 },
});
