import { useTranslation } from 'react-i18next';
import { StyleSheet } from 'react-native';

import { AppText } from '@/components/AppText';
import type { MessageKey } from '@/lib/errors';
import { colors } from '@/theme';

// Shows a translated error under a form; renders nothing when there is no error.
export function FormError({ messageKey }: { messageKey: MessageKey | null }) {
  const { t } = useTranslation();
  if (!messageKey) return null;

  return (
    <AppText accessibilityRole="alert" variant="caption" style={styles.error}>
      {t(messageKey)}
    </AppText>
  );
}

const styles = StyleSheet.create({
  error: { color: colors.danger },
});
