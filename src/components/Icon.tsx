import Feather from '@expo/vector-icons/Feather';
import type { ComponentProps } from 'react';

import { colors } from '@/theme';

export type IconName = ComponentProps<typeof Feather>['name'];

type IconProps = {
  name: IconName;
  size?: number;
  color?: string;
};

// The only icon family of the app: thin line icons.
export function Icon({ name, size = 22, color = colors.text }: IconProps) {
  return <Feather name={name} size={size} color={color} />;
}
