import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { KeyboardAvoidingView, Modal, Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Icon } from '@/components/Icon';
import { OutsideGroup } from '@/components/ListGroup';
import { RoundButton } from '@/components/RoundButton';
import { TopBar } from '@/components/TopBar';
import { useHasSidebar } from '@/lib/useHasSidebar';
import { colors, radius, spacing } from '@/theme';

type SheetProps = {
  visible: boolean;
  title: string;
  onClose: () => void;
  children: ReactNode;
};

// Panel from the bottom to pick something (a client, a date); a centred window on
// desktop. The X or a tap outside closes it.
export function Sheet({ visible, title, onClose, children }: SheetProps) {
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const centred = useHasSidebar();
  const close = (
    <RoundButton label={t('common.close')} onPress={onClose}>
      <Icon name="x" />
    </RoundButton>
  );

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <KeyboardAvoidingView
        style={[styles.backdrop, { paddingTop: insets.top + spacing.md }, centred && styles.centred]}
        behavior="padding"
      >
        <Pressable style={StyleSheet.absoluteFill} onPress={onClose} accessible={false} tabIndex={-1} />
        <View
          style={[
            styles.sheet,
            { paddingBottom: Math.max(insets.bottom, spacing.md) },
            centred && styles.window,
          ]}
          accessibilityViewIsModal
        >
          <TopBar title={title} left={close} />
          <OutsideGroup>{children}</OutsideGroup>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'flex-end',
    backgroundColor: colors.backdrop,
  },
  centred: { justifyContent: 'center', paddingHorizontal: spacing.md, paddingBottom: spacing.md },
  sheet: {
    width: '100%',
    maxWidth: 480,
    maxHeight: '100%',
    gap: spacing.md,
    padding: spacing.md,
    borderTopLeftRadius: radius.xl,
    borderTopRightRadius: radius.xl,
    backgroundColor: colors.background,
  },
  window: { borderRadius: radius.xl },
});
