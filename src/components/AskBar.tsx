import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { Icon } from '@/components/Icon';
import { colors, radius, shadow, spacing } from '@/theme';

// Input box for the assistant. Disabled until Phase 6: it will get its own
// props (text, onSend, onMic) then, without redesigning the home screen.
export function AskBar() {
  const { t } = useTranslation();

  return (
    <View
      style={styles.box}
      accessible
      accessibilityLabel={`${t('ask.placeholder')} (${t('ask.comingSoon')})`}
      accessibilityState={{ disabled: true }}
      aria-disabled
    >
      <AppText muted numberOfLines={1}>
        {t('ask.placeholder')}
      </AppText>
      <View style={styles.row}>
        <View style={styles.hint}>
          <AppText variant="caption" muted>
            {t('ask.comingSoon')}
          </AppText>
        </View>
        <View style={styles.mic}>
          <Icon name="mic" size={20} color={colors.textMuted} />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  box: {
    gap: spacing.sm,
    paddingTop: spacing.md,
    paddingBottom: spacing.sm,
    paddingLeft: spacing.md,
    paddingRight: spacing.sm,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    boxShadow: shadow.floating,
  },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  hint: {
    paddingHorizontal: spacing.sm,
    borderRadius: radius.pill,
    backgroundColor: colors.surfaceMuted,
  },
  mic: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.pill,
    backgroundColor: colors.surfaceMuted,
  },
});
