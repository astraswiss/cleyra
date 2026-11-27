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
import { useAsyncAction } from '@/lib/useAsyncAction';
import { spacing } from '@/theme';

// Only logout for now: company, name and language arrive in step 9.
export default function SettingsScreen() {
  const { t } = useTranslation();
  const logout = useAsyncAction(useCallback(() => signOut(), []));

  return (
    <Screen>
      <MenuButton />
      <AppText variant="title">{t('nav.settings')}</AppText>
      <Card title={t('common.comingSoonTitle')} text={t('common.comingSoonText')} />
      <View style={styles.logout}>
        <FormError messageKey={logout.error} />
        <Button label={t('auth.logout')} variant="secondary" onPress={logout.run} busy={logout.busy} />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  logout: { marginTop: 'auto', gap: spacing.sm },
});
