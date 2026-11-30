import { useTranslation } from 'react-i18next';
import { Modal, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { Button } from '@/components/Button';
import { colors, radius, shadow, spacing } from '@/theme';

type ConfirmDialogProps = {
  visible: boolean;
  title: string;
  text: string;
  confirmLabel: string;
  busy?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
};

// "Are you sure?" for actions that cannot be undone. Works on phone and web
// (the system Alert does nothing on web).
export function ConfirmDialog({ visible, title, text, confirmLabel, busy, onConfirm, onCancel }: ConfirmDialogProps) {
  const { t } = useTranslation();

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onCancel}>
      <View style={styles.backdrop}>
        <View style={styles.dialog} accessibilityViewIsModal>
          <AppText accessibilityRole="header" style={styles.title}>
            {title}
          </AppText>
          <AppText variant="caption" muted>
            {text}
          </AppText>
          <View style={styles.actions}>
            <View style={styles.action}>
              <Button label={t('common.cancel')} variant="soft" onPress={onCancel} disabled={busy} />
            </View>
            <View style={styles.action}>
              <Button label={confirmLabel} variant="softDanger" onPress={onConfirm} busy={busy} />
            </View>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.lg,
    backgroundColor: colors.backdrop,
  },
  dialog: {
    width: '100%',
    maxWidth: 360,
    gap: spacing.sm,
    padding: spacing.md,
    borderRadius: radius.xl,
    backgroundColor: colors.surface,
    boxShadow: shadow.floating,
  },
  title: { fontWeight: '600', paddingHorizontal: spacing.xs, paddingTop: spacing.xs },
  actions: { flexDirection: 'row', gap: spacing.sm, marginTop: spacing.sm },
  action: { flex: 1 },
});
