import type { TextStyle } from 'react-native';

// Large, readable text sizes.
export const typography = {
  title: { fontSize: 28, lineHeight: 36, fontWeight: '700' },
  heading: { fontSize: 20, lineHeight: 28, fontWeight: '600' },
  body: { fontSize: 17, lineHeight: 26, fontWeight: '400' },
  caption: { fontSize: 15, lineHeight: 22, fontWeight: '400' },
} satisfies Record<string, TextStyle>;

export type TextVariant = keyof typeof typography;
