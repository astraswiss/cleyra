import type { TextStyle } from 'react-native';

// Large, readable text sizes.
export const typography = {
  title: { fontSize: 30, lineHeight: 38, fontWeight: '700', letterSpacing: -0.5 },
  heading: { fontSize: 20, lineHeight: 28, fontWeight: '600', letterSpacing: -0.2 },
  body: { fontSize: 17, lineHeight: 26, fontWeight: '400' },
  caption: { fontSize: 15, lineHeight: 22, fontWeight: '400' },
} satisfies Record<string, TextStyle>;

export type TextVariant = keyof typeof typography;
