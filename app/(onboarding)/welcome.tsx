import { router } from 'expo-router';
import { useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { Button } from '@/components/Button';
import { FormError } from '@/components/FormError';
import { Screen } from '@/components/Screen';
import { signOut } from '@/features/auth/api';
import { useAsyncAction } from '@/lib/useAsyncAction';
import { spacing } from '@/theme';

export default function WelcomeScreen() {
  const { t } = useTranslation();
  const logout = useAsyncAction(useCallback(() => signOut(), []));

  return (
    <Screen narrow>
      <View style={styles.center}>
        <AppText variant="title" style={styles.text}>{t('onboarding.welcomeTitle')}</AppText>
        <AppText muted style={styles.text}>{t('onboarding.welcomeText')}</AppText>
      </View>
      <View style={styles.actions}>
        {/* "I have an invite code" arrives in Phase 1.5. */}
        <Button label={t('onboarding.createCompany')} onPress={() => router.push('/name')} />
        <Button label={t('auth.logout')} variant="text" onPress={logout.run} busy={logout.busy} />
        <FormError messageKey={logout.error} />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, justifyContent: 'center', gap: spacing.sm },
  text: { textAlign: 'center' },
  actions: { gap: spacing.sm },
});
