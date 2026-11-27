import { router } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';

import { Button } from '@/components/Button';
import { spacing } from '@/theme';

// Top-left "back" of detail screens. Goes home if the screen was opened directly (web link).
export function BackButton() {
  const { t } = useTranslation();

  return (
    <View style={styles.back}>
      <Button
        label={t('common.back')}
        variant="text"
        onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  back: { alignSelf: 'flex-start', marginLeft: -spacing.sm },
});
