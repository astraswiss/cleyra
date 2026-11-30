import { createContext, useContext, useState, type ReactNode } from 'react';
import { KeyboardAvoidingView, ScrollView, StyleSheet, View, type ViewStyle } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';

import { ScreenBar } from '@/components/ScreenBar';
import { useIsDesktop } from '@/lib/useIsDesktop';
import { colors, maxContentWidth, narrowContentHeight, narrowContentWidth, spacing } from '@/theme';

type ScreenProps = {
  children: ReactNode;
  /** Floats at the top while the content scrolls underneath. */
  header?: ReactNode;
  /** Floats at the bottom while the content scrolls underneath. */
  footer?: ReactNode;
  /** false when the content scrolls by itself (a long list): see useListContentStyle. */
  scrollable?: boolean;
  /** Login, onboarding and messages: narrow column, centred on desktop. */
  narrow?: boolean;
};

const ListContent = createContext<ViewStyle>({});

/** For a list that scrolls by itself: the centred column and the room for the floating bars. */
export const useListContentStyle = () => useContext(ListContent);

// Base layout of every screen: floating bars, scrolling, keyboard space,
// padding and a centered column on desktop.
export function Screen({ children, header, footer, scrollable = true, narrow = false }: ScreenProps) {
  const insets = useSafeAreaInsets();
  const centred = useIsDesktop() && narrow;
  const [headerHeight, setHeaderHeight] = useState(0);
  const [footerHeight, setFooterHeight] = useState(0);
  const width = narrow ? narrowContentWidth : maxContentWidth;
  const column = [styles.column, { maxWidth: width }];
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
            // The scroll area spans the window, so the scrollbar sits at its edge.
            <ScrollView
              style={styles.flex}
              contentContainerStyle={[styles.grow, centred && styles.centre, padding]}
              keyboardShouldPersistTaps="handled"
            >
              <View style={[column, styles.content, centred ? styles.box : styles.grow]}>{children}</View>
            </ScrollView>
          ) : (
            <ListContent.Provider value={{ ...styles.column, maxWidth: width, ...padding }}>
              <View style={styles.flex}>{children}</View>
            </ListContent.Provider>
          )}
          <ScreenBar edge="top" width={width} inset={insets.top} onHeight={setHeaderHeight}>
            {header}
          </ScreenBar>
          {footer ? (
            <ScreenBar edge="bottom" width={width} onHeight={setFooterHeight}>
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
  grow: { flexGrow: 1 },
  centre: { justifyContent: 'center' },
  box: { minHeight: narrowContentHeight },
  column: {
    width: '100%',
    alignSelf: 'center',
    paddingHorizontal: spacing.lg,
  },
  content: { gap: spacing.md },
});
