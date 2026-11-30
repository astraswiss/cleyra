import { useState } from 'react';
import { StyleSheet, TextInput, View, type TextInputProps } from 'react-native';

import { AppText } from '@/components/AppText';
import { useInGroup } from '@/components/ListGroup';
import { colors, controlSize, radius, spacing, typography } from '@/theme';

type TextFieldProps = Omit<TextInputProps, 'style'> & {
  label: string;
  hint?: string;
};

// A labelled text input: a box of its own, or a row of a ListGroup.
export function TextField({ label, hint, onFocus, onBlur, ...inputProps }: TextFieldProps) {
  const [focused, setFocused] = useState(false);
  const grouped = useInGroup();

  return (
    <View style={[styles.field, grouped && styles.row, grouped && focused && styles.rowFocused]}>
      <AppText variant="caption" muted={grouped && !focused} style={!grouped && styles.label}>
        {label}
      </AppText>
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
        style={[
          styles.input,
          !grouped && styles.box,
          inputProps.multiline && styles.multiline,
          !grouped && focused && styles.boxFocused,
        ]}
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
  row: { gap: 0, paddingHorizontal: spacing.md, paddingTop: spacing.sm, paddingBottom: spacing.xs },
  rowFocused: { backgroundColor: colors.surfaceMuted },
  label: { fontWeight: '600' },
  input: {
    // Only the font size: the body line height would push the text below the middle.
    fontSize: typography.body.fontSize,
    color: colors.text,
    height: controlSize.bar,
    paddingHorizontal: 0,
    paddingVertical: 0,
    textAlignVertical: 'center', // Android
    outlineStyle: 'solid', // web: without it, outlineWidth is ignored
    outlineWidth: 0, // the grey row or the accent border already shows focus
  },
  box: {
    height: controlSize.action,
    paddingHorizontal: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
  },
  multiline: { height: 120, paddingVertical: spacing.sm, textAlignVertical: 'top' },
  boxFocused: { borderColor: colors.accent },
});
