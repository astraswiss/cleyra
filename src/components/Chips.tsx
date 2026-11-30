import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { colors, radius, spacing } from '@/theme';

type ChipsProps<T> = {
  options: { value: T; label: string }[];
  selected: T | null;
  onSelect: (value: T) => void;
};

// Row of small buttons for quick choices.
export function Chips<T extends string | number>({ options, selected, onSelect }: ChipsProps<T>) {
  return (
    <View style={styles.row}>
      {options.map((option) => {
        const active = option.value === selected;
        return (
          <Pressable
            key={option.value}
            accessibilityRole="button"
            accessibilityLabel={option.label}
            accessibilityState={{ selected: active }}
            aria-selected={active} // web ignores accessibilityState
            onPress={() => onSelect(option.value)}
            style={[styles.chip, active && styles.active]}
          >
            <AppText variant="caption" style={active && styles.activeText}>
              {option.label}
            </AppText>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  chip: {
    minHeight: 44,
    minWidth: 52, // five quick choices fit on one line of a small phone
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.sm,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  active: { backgroundColor: colors.accent, borderColor: colors.accent },
  activeText: { color: colors.onAccent, fontWeight: '600' },
});
