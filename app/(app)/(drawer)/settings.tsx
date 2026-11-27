import { useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { Button } from '@/components/Button';
import { FormError } from '@/components/FormError';
import { LoadingView } from '@/components/LoadingView';
import { MenuButton } from '@/components/MenuButton';
import { Screen } from '@/components/Screen';
import { signOut } from '@/features/auth/api';
import { useCompanyId, useSignedIn } from '@/features/auth/AuthProvider';
import { fetchCompany } from '@/features/company/api';
import { toDraft } from '@/features/settings/draft';
import { LanguageSetting } from '@/features/settings/LanguageSetting';
import { SettingsForm } from '@/features/settings/SettingsForm';
import { useAsyncAction } from '@/lib/useAsyncAction';
import { useFocusQuery } from '@/lib/useFocusQuery';
import { colors, spacing } from '@/theme';

export default function SettingsScreen() {
  const { t } = useTranslation();
  const companyId = useCompanyId();
  const { profile } = useSignedIn();
  const load = useCallback(() => fetchCompany(companyId), [companyId]);
  const { data, error, loading, reload } = useFocusQuery(load);
  const logout = useAsyncAction(useCallback(() => signOut(), []));

  return (
    <Screen>
      <MenuButton />
      <AppText variant="title">{t('nav.settings')}</AppText>
      {error ? (
        <>
          <FormError messageKey={error} />
          <Button label={t('common.retry')} variant="secondary" onPress={reload} busy={loading} />
        </>
      ) : null}
      {!data && loading ? <LoadingView /> : null}
      {/* The form keeps what the user typed when the data reloads in the background. */}
      {data ? <SettingsForm companyId={companyId} initial={toDraft(data, profile?.full_name ?? null)} /> : null}
      <View style={styles.section}>
        <LanguageSetting />
      </View>
      <View style={styles.section}>
        <FormError messageKey={logout.error} />
        <Button label={t('auth.logout')} variant="secondary" onPress={logout.run} busy={logout.busy} />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  section: {
    gap: spacing.sm,
    marginTop: spacing.sm,
    paddingTop: spacing.lg,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
});
