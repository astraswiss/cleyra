import { useState } from 'react';
import { StyleSheet, TextInput, View, type TextInputProps } from 'react-native';

import { AppText } from '@/components/AppText';
import { colors, radius, spacing, typography } from '@/theme';

type TextFieldProps = Omit<TextInputProps, 'style'> & {
  label: string;
  hint?: string;
  /** For search boxes: the label is still read by screen readers. */
  hideLabel?: boolean;
};

export function TextField({ label, hint, hideLabel, onFocus, onBlur, ...inputProps }: TextFieldProps) {
  const [focused, setFocused] = useState(false);

  return (
    <View style={styles.field}>
      {hideLabel ? null : (
        <AppText variant="caption" style={styles.label}>
          {label}
        </AppText>
      )}
      <TextInput
        accessibilityLabel={label}
        placeholderTextColor={colors.textMuted}
        {...inputProps}
        onFocus={(event) => {
          setFocused(true);
          onFocus?.(event);
        }}
        onBlur={(event) => {
          setFocused(false);
          onBlur?.(event);
        }}
        style={[styles.input, inputProps.multiline && styles.multiline, focused && styles.focused]}
      />
      {hint ? (
        <AppText variant="caption" muted>
          {hint}
        </AppText>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  field: { gap: spacing.xs },
  label: { fontWeight: '600' },
  input: {
    // Only the font size: the body line height would push the text below the middle.
    fontSize: typography.body.fontSize,
    color: colors.text,
    height: 52,
    paddingHorizontal: spacing.md,
    paddingVertical: 0,
    textAlignVertical: 'center', // Android
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    backgroundColor: colors.background,
    outlineWidth: 0, // web: the accent border already shows focus
  },
  multiline: { height: 120, paddingVertical: spacing.sm, textAlignVertical: 'top' },
  focused: { borderColor: colors.accent },
});
