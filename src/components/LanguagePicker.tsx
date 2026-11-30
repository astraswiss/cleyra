import { useTranslation } from 'react-i18next';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { Icon } from '@/components/Icon';
import { ListGroup } from '@/components/ListGroup';
import { supportedLanguages, type Language } from '@/lib/i18n';
import { colors, spacing } from '@/theme';

type LanguagePickerProps = {
  value: Language;
  onChange: (language: Language) => void;
};

export function LanguagePicker({ value, onChange }: LanguagePickerProps) {
  const { t } = useTranslation();

  return (
    <View accessibilityRole="radiogroup">
      <ListGroup>
        {supportedLanguages.map((language) => {
          const selected = language === value;
          return (
            <Pressable
              key={language}
              accessibilityRole="radio"
              accessibilityState={{ checked: selected }}
              aria-checked={selected} // web ignores accessibilityState
              onPress={() => onChange(language)}
              style={({ pressed }) => [styles.option, pressed && styles.pressed]}
            >
              <AppText style={[styles.name, selected && styles.selected]}>
                {t(`languages.${language}`)}
              </AppText>
              {selected ? <Icon name="check" size={20} /> : null}
            </Pressable>
          );
        })}
      </ListGroup>
    </View>
  );
}

const styles = StyleSheet.create({
  option: { flexDirection: 'row', alignItems: 'center', minHeight: 56, paddingHorizontal: spacing.md },
  pressed: { backgroundColor: colors.surfaceMuted },
  name: { flex: 1 },
  selected: { fontWeight: '600' },
});
