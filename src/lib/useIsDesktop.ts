import { Platform, useWindowDimensions } from 'react-native';

import { sidebarBreakpoint } from '@/theme';

// True on desktop web: the side menu stays open and small screens are centred.
export function useIsDesktop() {
  const { width } = useWindowDimensions();
  return Platform.OS === 'web' && width >= sidebarBreakpoint;
}
