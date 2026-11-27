import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { MicIcon } from '@/components/MicIcon';
import { colors, radius, spacing } from '@/theme';

// Input bar for the assistant. Disabled until Phase 6: it will get its own
// props (text, onSend, onMic) then, without redesigning the home screen.
export function AskBar() {
  const { t } = useTranslation();

  return (
    <View
      style={styles.bar}
      accessible
      accessibilityLabel={`${t('ask.placeholder')} (${t('ask.comingSoon')})`}
      accessibilityState={{ disabled: true }}
      aria-disabled
    >
      <AppText muted style={styles.placeholder} numberOfLines={1}>
        {t('ask.placeholder')}
      </AppText>
      <View style={styles.hint}>
        <AppText variant="caption" muted>
          {t('ask.comingSoon')}
        </AppText>
      </View>
      <MicIcon />
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    minHeight: 56,
    paddingLeft: spacing.lg,
    paddingRight: spacing.md,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  placeholder: { flex: 1 },
  hint: {
    paddingHorizontal: spacing.sm,
    borderRadius: radius.pill,
    backgroundColor: colors.surfaceActive,
  },
});
