import { useNavigation } from 'expo-router';
import { DrawerActions } from 'expo-router/react-navigation';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';

import { RoundButton } from '@/components/RoundButton';
import { useHasSidebar } from '@/lib/useHasSidebar';
import { colors } from '@/theme';

// Top-left button that opens the side menu. Hidden when the sidebar is always visible.
export function MenuButton() {
  const { t } = useTranslation();
  const navigation = useNavigation();
  const hasSidebar = useHasSidebar();
  if (hasSidebar) return null;

  return (
    <RoundButton label={t('nav.openMenu')} onPress={() => navigation.dispatch(DrawerActions.openDrawer())}>
      <View style={styles.lines}>
        <View style={styles.line} />
        <View style={[styles.line, styles.short]} />
      </View>
    </RoundButton>
  );
}

const styles = StyleSheet.create({
  lines: { width: 18, gap: 6 },
  line: { height: 2, borderRadius: 1, backgroundColor: colors.text },
  short: { width: 12 },
});
