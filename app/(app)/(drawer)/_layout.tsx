import { Drawer } from 'expo-router/drawer';
import { useTranslation } from 'react-i18next';

import { SidebarContent } from '@/components/SidebarContent';
import { useHasSidebar } from '@/lib/useHasSidebar';
import { colors, radius, sidebarWidth, typography } from '@/theme';

// Side menu instead of bottom tabs. On desktop web it stays open as a sidebar.
export default function DrawerLayout() {
  const { t } = useTranslation();
  const hasSidebar = useHasSidebar();

  return (
    <Drawer
      drawerContent={(props) => <SidebarContent {...props} />}
      screenOptions={{
        title: t('app.name'),
        headerShown: false,
        drawerType: hasSidebar ? 'permanent' : 'front',
        drawerStyle: {
          width: sidebarWidth,
          backgroundColor: colors.surfaceMuted,
          borderRightWidth: 1,
          borderRightColor: colors.border,
          borderTopRightRadius: 0,
          borderBottomRightRadius: 0,
        },
        drawerActiveBackgroundColor: colors.surfaceActive,
        drawerActiveTintColor: colors.text,
        drawerInactiveTintColor: colors.textMuted,
        drawerItemStyle: { borderRadius: radius.md },
        drawerLabelStyle: { fontSize: typography.body.fontSize, fontWeight: '500' },
        sceneStyle: { backgroundColor: colors.background },
      }}
    >
      <Drawer.Screen name="index" options={{ drawerLabel: t('nav.home') }} />
      <Drawer.Screen name="calendar" options={{ drawerLabel: t('nav.calendar') }} />
      <Drawer.Screen name="clients" options={{ drawerLabel: t('nav.clients') }} />
      <Drawer.Screen name="settings" options={{ drawerLabel: t('nav.settings') }} />
    </Drawer>
  );
}
