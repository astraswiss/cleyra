import { createContext, useContext, useState, type ReactNode } from 'react';
import { KeyboardAvoidingView, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';

import { ScreenBar } from '@/components/ScreenBar';
import { colors, maxContentWidth, spacing } from '@/theme';

type ScreenProps = {
  children: ReactNode;
  /** Floats at the top while the content scrolls underneath. */
  header?: ReactNode;
  /** Floats at the bottom while the content scrolls underneath. */
  footer?: ReactNode;
  /** false when the content scrolls by itself (a long list): see useBarsPadding. */
  scrollable?: boolean;
};

const BarsPadding = createContext({ paddingTop: 0, paddingBottom: 0 });

/** For a list that scrolls by itself: the room it must leave for the floating bars. */
export const useBarsPadding = () => useContext(BarsPadding);

// Base layout of every screen: floating bars, scrolling, keyboard space,
// padding and a centered column on desktop.
export function Screen({ children, header, footer, scrollable = true }: ScreenProps) {
  const insets = useSafeAreaInsets();
  const [headerHeight, setHeaderHeight] = useState(0);
  const [footerHeight, setFooterHeight] = useState(0);
  const padding = {
    paddingTop: header ? headerHeight : insets.top + spacing.lg,
    paddingBottom: footer ? footerHeight : spacing.lg,
  };

  return (
    // No "top" edge: the content also scrolls under the status bar.
    <SafeAreaView style={styles.safeArea} edges={['left', 'right', 'bottom']}>
      {/* "padding" on Android too: the window no longer resizes for the keyboard. */}
      <KeyboardAvoidingView style={styles.flex} behavior="padding">
        <View style={styles.flex}>
          {scrollable ? (
            <ScrollView
              style={styles.flex}
              contentContainerStyle={[styles.column, styles.content, padding]}
              keyboardShouldPersistTaps="handled"
            >
              {children}
            </ScrollView>
          ) : (
            <BarsPadding.Provider value={padding}>
              <View style={[styles.column, styles.flex]}>{children}</View>
            </BarsPadding.Provider>
          )}
          <ScreenBar edge="top" inset={insets.top} onHeight={setHeaderHeight}>
            {header}
          </ScreenBar>
          {footer ? (
            <ScreenBar edge="bottom" onHeight={setFooterHeight}>
              {footer}
            </ScreenBar>
          ) : null}
        </View>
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
  content: { flexGrow: 1, gap: spacing.md },
});
