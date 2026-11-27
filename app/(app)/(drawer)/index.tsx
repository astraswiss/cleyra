import { useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { FormError } from '@/components/FormError';
import { MenuButton } from '@/components/MenuButton';
import { Screen } from '@/components/Screen';
import { signOut } from '@/features/auth/api';
import { useSignedIn } from '@/features/auth/AuthProvider';
import { useAsyncAction } from '@/lib/useAsyncAction';
import { spacing } from '@/theme';

// Temporary home: the chat-style home arrives in step 5, logout moves to settings in step 9.
export default function HomeScreen() {
  const { t } = useTranslation();
  const { profile } = useSignedIn();
  const logout = useAsyncAction(useCallback(() => signOut(), []));
  const firstName = profile?.full_name?.trim().split(/\s+/)[0];

  return (
    <Screen>
      <MenuButton />
      <AppText variant="title">
        {firstName ? t('home.greeting', { name: firstName }) : t('home.greetingNoName')}
      </AppText>
      <Card title={t('home.firstClientTitle')} text={t('home.firstClientText')} />
      <View style={styles.footer}>
        <FormError messageKey={logout.error} />
        <Button label={t('auth.logout')} variant="secondary" onPress={logout.run} busy={logout.busy} />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  footer: { marginTop: 'auto', gap: spacing.sm },
});
