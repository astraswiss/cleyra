import { LinearGradient } from 'expo-linear-gradient';
import type { ReactNode } from 'react';
import { Platform, StyleSheet, View } from 'react-native';

import { colors, fadeHeight, spacing } from '@/theme';

const gradients = {
  top: {
    colors: [colors.background, colors.backgroundVeil, colors.backgroundClear],
    locations: [0, 0.65, 1],
  },
  bottom: {
    colors: [colors.backgroundClear, colors.backgroundVeil, colors.background],
    locations: [0, 0.4, 1],
  },
} as const;

type ScreenBarProps = {
  edge: 'top' | 'bottom';
  children?: ReactNode;
  /** Widest the content gets; the bar and its fade are as wide as the content. */
  width: number;
  /** Space kept free for the status bar of the phone (top edge). */
  inset?: number;
  onHeight: (height: number) => void;
};

// Bar floating over the content, which fades away underneath it.
export function ScreenBar({ edge, children, width, inset = 0, onHeight }: ScreenBarProps) {
  const padding =
    edge === 'top'
      ? { paddingTop: inset + (children ? spacing.sm : 0), paddingBottom: children ? fadeHeight : 0 }
      : { paddingTop: fadeHeight, paddingBottom: spacing.md };

  return (
    <View style={[styles.bar, styles[edge]]} onLayout={(event) => onHeight(event.nativeEvent.layout.height)}>
      <View style={[styles.column, { maxWidth: width }]}>
        <LinearGradient {...gradients[edge]} style={styles.fade} />
        <View style={[styles.content, padding]}>{children}</View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  // "box-none" / "none": taps and scrolling between the buttons reach the content.
  bar: { position: 'absolute', left: 0, right: 0, pointerEvents: 'box-none' },
  top: { top: 0 },
  bottom: { bottom: 0 },
  column: { width: '100%', alignSelf: 'center', pointerEvents: 'box-none' },
  fade: {
    ...StyleSheet.absoluteFill,
    // Web: leave the scrollbar of a narrow window uncovered (the content ends further in).
    right: Platform.OS === 'web' ? spacing.md : 0,
    pointerEvents: 'none',
  },
  content: { paddingHorizontal: spacing.lg, gap: spacing.sm, pointerEvents: 'box-none' },
});
