import { StyleSheet, View } from 'react-native';

import { colors } from '@/theme';

// Small microphone drawn with views (no icon library needed).
export function MicIcon() {
  return (
    <View style={styles.icon}>
      <View style={styles.capsule} />
      <View style={styles.holder} />
      <View style={styles.stem} />
    </View>
  );
}

const styles = StyleSheet.create({
  icon: { width: 24, height: 24, alignItems: 'center' },
  capsule: { width: 8, height: 14, borderRadius: 4, backgroundColor: colors.textMuted },
  holder: {
    position: 'absolute',
    top: 8,
    width: 16,
    height: 11,
    borderWidth: 2,
    borderTopWidth: 0,
    borderColor: colors.textMuted,
    borderBottomLeftRadius: 8,
    borderBottomRightRadius: 8,
  },
  stem: { position: 'absolute', top: 19, width: 2, height: 5, backgroundColor: colors.textMuted },
});
