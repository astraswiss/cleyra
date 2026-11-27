import { useTranslation } from 'react-i18next';
import { Modal, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { Button } from '@/components/Button';
import { colors, radius, spacing } from '@/theme';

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
          <AppText variant="heading">{title}</AppText>
          <AppText muted>{text}</AppText>
          <View style={styles.actions}>
            <Button label={confirmLabel} variant="danger" onPress={onConfirm} busy={busy} />
            <Button label={t('common.cancel')} variant="secondary" onPress={onCancel} disabled={busy} />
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
    maxWidth: 400,
    gap: spacing.sm,
    padding: spacing.lg,
    borderRadius: radius.md,
    backgroundColor: colors.background,
  },
  actions: { gap: spacing.sm, marginTop: spacing.md },
});
