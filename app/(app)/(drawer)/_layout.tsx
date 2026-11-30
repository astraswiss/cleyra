import { Drawer } from 'expo-router/drawer';
import { useTranslation } from 'react-i18next';
import { useWindowDimensions, View, type ColorValue } from 'react-native';
import type { LegacyPanGesture } from 'react-native-gesture-handler';

import { Icon, type IconName } from '@/components/Icon';
import { SidebarContent } from '@/components/SidebarContent';
import { useHasSidebar } from '@/lib/useHasSidebar';
import { colors, radius, sidebarWidth, typography } from '@/theme';

const menuIcon = (name: IconName) =>
  function MenuIcon({ color }: { color: ColorValue }) {
    return <Icon name={name} size={20} color={color as string} />;
  };

// The swipe must be clearly sideways, so taps and scrolling are not mistaken for it.
// Cast: the drawer passes the "legacy" gesture of the library, but its types name the new one.
function onlyClearSwipes<T>(gesture: T) {
  return (gesture as unknown as LegacyPanGesture)
    .activeOffsetX([-15, 15])
    .failOffsetY([-10, 10]) as unknown as T;
}

// Side menu instead of bottom tabs. On desktop web it stays open as a sidebar.
export default function DrawerLayout() {
  const { t } = useTranslation();
  const hasSidebar = useHasSidebar();
  const { width } = useWindowDimensions();

  return (
    // The sliding screen must not make the web page wider than the window.
    <View style={{ flex: 1, overflow: 'hidden' }}>
      <Drawer
        drawerContent={(props) => <SidebarContent {...props} />}
        screenOptions={{
          title: t('app.name'),
          headerShown: false,
          drawerType: hasSidebar ? 'permanent' : 'slide',
          overlayColor: colors.scrim,
          // In the phone app a swipe to the right opens the menu from anywhere on the screen.
          swipeEdgeWidth: width,
          configureGestureHandler: onlyClearSwipes,
          drawerStyle: {
            width: hasSidebar ? sidebarWidth : Math.min(width * 0.8, 320),
            backgroundColor: colors.surfaceMuted,
            borderRightWidth: hasSidebar ? 1 : 0,
            borderRightColor: colors.border,
            borderTopRightRadius: 0,
            borderBottomRightRadius: 0,
          },
          drawerActiveBackgroundColor: colors.surfaceActive,
          drawerActiveTintColor: colors.text,
          drawerInactiveTintColor: colors.text,
          drawerItemStyle: { borderRadius: radius.md },
          drawerLabelStyle: { fontSize: typography.body.fontSize, fontWeight: '400' },
          sceneStyle: { backgroundColor: colors.background },
        }}
      >
        <Drawer.Screen name="index" options={{ drawerLabel: t('nav.home'), drawerIcon: menuIcon('home') }} />
        <Drawer.Screen name="calendar" options={{ drawerLabel: t('nav.calendar'), drawerIcon: menuIcon('calendar') }} />
        <Drawer.Screen name="clients" options={{ drawerLabel: t('nav.clients'), drawerIcon: menuIcon('users') }} />
        <Drawer.Screen name="settings" options={{ drawerLabel: t('nav.settings'), drawerIcon: menuIcon('settings') }} />
      </Drawer>
    </View>
  );
}
