import { router } from 'expo-router';
import { DrawerContentScrollView, DrawerItemList, type DrawerContentComponentProps } from 'expo-router/drawer';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppText } from '@/components/AppText';
import { FloatingAction } from '@/components/FloatingAction';
import { useHasSidebar } from '@/lib/useHasSidebar';
import { spacing } from '@/theme';

// Content of the side menu: app name, the sections and, on the phone, "new job".
export function SidebarContent(props: DrawerContentComponentProps) {
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const hasSidebar = useHasSidebar();

  return (
    <View style={styles.menu}>
      <DrawerContentScrollView {...props}>
        <AppText variant="title" style={styles.brand}>
          {t('app.name')}
        </AppText>
        <DrawerItemList {...props} />
      </DrawerContentScrollView>
      {/* The permanent sidebar needs no button: the screens next to it have their own. */}
      {hasSidebar ? null : (
        <View style={[styles.footer, { paddingBottom: insets.bottom + spacing.md }]}>
          <FloatingAction
            label={t('home.newJob')}
            onPress={() => {
              props.navigation.closeDrawer();
              router.push('/jobs/new');
            }}
          />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  menu: { flex: 1 },
  brand: { paddingHorizontal: spacing.md, paddingVertical: spacing.md },
  footer: { paddingTop: spacing.sm, paddingHorizontal: spacing.md },
});
