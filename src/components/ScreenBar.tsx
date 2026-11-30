import { LinearGradient } from 'expo-linear-gradient';
import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { colors, fadeHeight, maxContentWidth, spacing } from '@/theme';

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
  /** Space kept free for the status bar of the phone (top edge). */
  inset?: number;
  onHeight: (height: number) => void;
};

// Bar floating over the content, which fades away underneath it.
export function ScreenBar({ edge, children, inset = 0, onHeight }: ScreenBarProps) {
  const padding =
    edge === 'top'
      ? { paddingTop: inset + (children ? spacing.sm : 0), paddingBottom: children ? fadeHeight : 0 }
      : { paddingTop: fadeHeight, paddingBottom: spacing.md };

  return (
    <View style={[styles.bar, styles[edge]]} onLayout={(event) => onHeight(event.nativeEvent.layout.height)}>
      <LinearGradient {...gradients[edge]} style={styles.fade} />
      <View style={[styles.column, padding]}>{children}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  // "box-none" / "none": taps and scrolling between the buttons reach the content.
  bar: { position: 'absolute', left: 0, right: 0, pointerEvents: 'box-none' },
  top: { top: 0 },
  bottom: { bottom: 0 },
  fade: { ...StyleSheet.absoluteFill, pointerEvents: 'none' },
  column: {
    width: '100%',
    maxWidth: maxContentWidth,
    alignSelf: 'center',
    paddingHorizontal: spacing.lg,
    gap: spacing.sm,
    pointerEvents: 'box-none',
  },
});
