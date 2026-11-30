import type { TextStyle } from 'react-native';

// Loaded in app/_layout.tsx. Only for greetings and big titles.
export const serifFont = 'SourceSerif4_400Regular';

// Large, readable text sizes.
export const typography = {
  // No fontWeight: the serif font file already is the regular weight.
  title: { fontFamily: serifFont, fontSize: 32, lineHeight: 40 },
  heading: { fontSize: 20, lineHeight: 28, fontWeight: '600', letterSpacing: -0.2 },
  body: { fontSize: 17, lineHeight: 26, fontWeight: '400' },
  caption: { fontSize: 15, lineHeight: 22, fontWeight: '400' },
} satisfies Record<string, TextStyle>;

export type TextVariant = keyof typeof typography;
