import { useTranslation } from 'react-i18next';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { supportedLanguages, type Language } from '@/lib/i18n';
import { colors, radius, spacing } from '@/theme';

type LanguagePickerProps = {
  value: Language;
  onChange: (language: Language) => void;
};

export function LanguagePicker({ value, onChange }: LanguagePickerProps) {
  const { t } = useTranslation();

  return (
    <View style={styles.list} accessibilityRole="radiogroup">
      {supportedLanguages.map((language) => {
        const selected = language === value;
        return (
          <Pressable
            key={language}
            accessibilityRole="radio"
            accessibilityState={{ checked: selected }}
            aria-checked={selected} // web ignores accessibilityState
            onPress={() => onChange(language)}
            style={[styles.option, selected && styles.selected]}
          >
            <View style={[styles.dot, selected && styles.dotSelected]} />
            <AppText style={selected && styles.selectedText}>{t(`languages.${language}`)}</AppText>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  list: { gap: spacing.sm },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    minHeight: 56,
    paddingHorizontal: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
  },
  selected: { borderColor: colors.accent, backgroundColor: colors.surfaceMuted },
  selectedText: { fontWeight: '600' },
  dot: { width: 20, height: 20, borderRadius: radius.pill, borderWidth: 2, borderColor: colors.border },
  dotSelected: { borderColor: colors.accent, borderWidth: 6 },
});
