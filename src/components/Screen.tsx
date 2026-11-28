import type { ReactNode } from 'react';
import { KeyboardAvoidingView, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { colors, maxContentWidth, spacing } from '@/theme';

type ScreenProps = {
  children: ReactNode;
  /** Stays at the top while the content scrolls. */
  header?: ReactNode;
  /** Stays at the bottom while the content scrolls. */
  footer?: ReactNode;
  /** false when the content scrolls by itself (a long list). */
  scrollable?: boolean;
};

// Base layout of every screen: safe area, scrolling, keyboard space,
// padding and a centered column on desktop.
export function Screen({ children, header, footer, scrollable = true }: ScreenProps) {
  return (
    <SafeAreaView style={styles.safeArea}>
      {/* "padding" on Android too: the window no longer resizes for the keyboard. */}
      <KeyboardAvoidingView style={styles.flex} behavior="padding">
        {header ? <View style={[styles.column, styles.header]}>{header}</View> : null}
        {scrollable ? (
          <ScrollView
            style={styles.flex}
            contentContainerStyle={[styles.column, styles.content]}
            keyboardShouldPersistTaps="handled"
          >
            {children}
          </ScrollView>
        ) : (
          <View style={[styles.column, styles.flex]}>{children}</View>
        )}
        {footer ? <View style={[styles.column, styles.footer]}>{footer}</View> : null}
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.background,
  },
  flex: { flex: 1 },
  column: {
    width: '100%',
    maxWidth: maxContentWidth,
    alignSelf: 'center',
    paddingHorizontal: spacing.lg,
  },
  header: { paddingTop: spacing.sm, gap: spacing.sm },
  content: {
    flexGrow: 1,
    paddingVertical: spacing.lg,
    gap: spacing.md,
  },
  footer: {
    paddingTop: spacing.sm,
    paddingBottom: spacing.md,
    gap: spacing.sm,
  },
});
