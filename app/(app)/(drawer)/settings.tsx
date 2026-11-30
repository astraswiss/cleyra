import { useCallback } from 'react';
import { useTranslation } from 'react-i18next';

import { Button } from '@/components/Button';
import { FormError } from '@/components/FormError';
import { LoadingView } from '@/components/LoadingView';
import { MenuButton } from '@/components/MenuButton';
import { Screen } from '@/components/Screen';
import { TopBar } from '@/components/TopBar';
import { signOut } from '@/features/auth/api';
import { useCompanyId, useSignedIn } from '@/features/auth/AuthProvider';
import { fetchCompany } from '@/features/company/api';
import { toDraft } from '@/features/settings/draft';
import { LanguageSetting } from '@/features/settings/LanguageSetting';
import { SettingsForm } from '@/features/settings/SettingsForm';
import { useAsyncAction } from '@/lib/useAsyncAction';
import { useFocusQuery } from '@/lib/useFocusQuery';

export default function SettingsScreen() {
  const { t } = useTranslation();
  const companyId = useCompanyId();
  const { profile } = useSignedIn();
  const load = useCallback(() => fetchCompany(companyId), [companyId]);
  const { data, error, loading, reload } = useFocusQuery(load);
  const logout = useAsyncAction(useCallback(() => signOut(), []));

  return (
    <Screen header={<TopBar title={t('nav.settings')} left={<MenuButton />} />}>
      {error ? (
        <>
          <FormError messageKey={error} />
          <Button label={t('common.retry')} variant="secondary" onPress={reload} busy={loading} />
        </>
      ) : null}
      {!data && loading ? <LoadingView /> : null}
      {/* The form keeps what the user typed when the data reloads in the background. */}
      {data ? <SettingsForm companyId={companyId} initial={toDraft(data, profile?.full_name ?? null)} /> : null}
      <LanguageSetting />
      <FormError messageKey={logout.error} />
      <Button label={t('auth.logout')} variant="danger" onPress={logout.run} busy={logout.busy} />
    </Screen>
  );
}
