import { useNavigation } from 'expo-router';
import { DrawerActions } from 'expo-router/react-navigation';
import { useTranslation } from 'react-i18next';
import { Pressable, StyleSheet, View } from 'react-native';

import { useHasSidebar } from '@/lib/useHasSidebar';
import { colors, radius, spacing } from '@/theme';

// Top-left button that opens the side menu. Hidden when the sidebar is always visible.
export function MenuButton() {
  const { t } = useTranslation();
  const navigation = useNavigation();
  const hasSidebar = useHasSidebar();
  if (hasSidebar) return null;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={t('nav.openMenu')}
      onPress={() => navigation.dispatch(DrawerActions.openDrawer())}
      style={({ pressed }) => [styles.button, pressed && styles.pressed]}
    >
      {[0, 1, 2].map((line) => (
        <View key={line} style={styles.line} />
      ))}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    width: 44,
    height: 44,
    marginLeft: -spacing.sm,
    alignSelf: 'flex-start',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    borderRadius: radius.md,
  },
  pressed: { backgroundColor: colors.surface },
  line: { width: 22, height: 2, borderRadius: 1, backgroundColor: colors.text },
});
