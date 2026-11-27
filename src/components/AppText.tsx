import { Text, type TextProps } from 'react-native';

import { colors, typography, type TextVariant } from '@/theme';

type AppTextProps = TextProps & {
  variant?: TextVariant;
  muted?: boolean;
};

export function AppText({ variant = 'body', muted = false, style, ...props }: AppTextProps) {
  return (
    <Text
      {...props}
      style={[typography[variant], { color: muted ? colors.textMuted : colors.text }, style]}
    />
  );
}
