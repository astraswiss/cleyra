import { StyleSheet, TextInput, View, type TextInputProps } from 'react-native';

import { Icon } from '@/components/Icon';
import { colors, controlSize, radius, shadow, spacing, typography } from '@/theme';

type SearchBarProps = Omit<TextInputProps, 'style'> & {
  /** Read by screen readers. */
  label: string;
};

// Floating search field, shown at the bottom above the keyboard.
export function SearchBar({ label, ...inputProps }: SearchBarProps) {
  return (
    <View style={styles.bar}>
      <Icon name="search" size={20} color={colors.textMuted} />
      <TextInput
        accessibilityLabel={label}
        placeholderTextColor={colors.textMuted}
        autoCorrect={false}
        inputMode="search"
        returnKeyType="search"
        {...inputProps}
        style={styles.input}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    height: controlSize.action,
    paddingHorizontal: spacing.md,
    borderRadius: radius.pill,
    backgroundColor: colors.surface,
    boxShadow: shadow.floating,
  },
  input: {
    flex: 1,
    minWidth: 0, // web: let the field shrink next to the close button
    height: '100%',
    fontSize: typography.body.fontSize,
    color: colors.text,
    paddingVertical: 0,
    outlineStyle: 'solid', // web: without it, outlineWidth is ignored
    outlineWidth: 0,
  },
});
