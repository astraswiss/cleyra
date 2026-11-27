import { DrawerContentScrollView, DrawerItemList, type DrawerContentComponentProps } from 'expo-router/drawer';
import { useTranslation } from 'react-i18next';
import { StyleSheet } from 'react-native';

import { AppText } from '@/components/AppText';
import { spacing } from '@/theme';

// Content of the side menu: app name and the list of sections.
export function SidebarContent(props: DrawerContentComponentProps) {
  const { t } = useTranslation();

  return (
    <DrawerContentScrollView {...props}>
      <AppText variant="heading" style={styles.brand}>
        {t('app.name')}
      </AppText>
      <DrawerItemList {...props} />
    </DrawerContentScrollView>
  );
}

const styles = StyleSheet.create({
  brand: { paddingHorizontal: spacing.md, paddingVertical: spacing.md },
});
