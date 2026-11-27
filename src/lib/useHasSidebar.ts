import { Platform, useWindowDimensions } from 'react-native';

import { sidebarBreakpoint } from '@/theme';

// True on desktop web, where the side menu stays open next to the content.
export function useHasSidebar() {
  const { width } = useWindowDimensions();
  return Platform.OS === 'web' && width >= sidebarBreakpoint;
}
