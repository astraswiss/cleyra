import { useCallback, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';

import { AppText } from '@/components/AppText';
import { BackButton } from '@/components/BackButton';
import { Button } from '@/components/Button';
import { FormError } from '@/components/FormError';
import { LoadingView } from '@/components/LoadingView';
import { Screen } from '@/components/Screen';
import { TopBar } from '@/components/TopBar';
import { fetchJob, type Job } from '@/features/jobs/api';
import { useFocusQuery } from '@/lib/useFocusQuery';

type JobScreenProps = {
  id: string;
  /** Shown in the top bar. */
  title: string;
  children: (job: Job) => ReactNode;
  /** Floats at the bottom once the job is loaded. */
  action?: ReactNode;
};

// Shared frame of the job detail and edit screens: loads the job and handles
// loading, errors and "not found".
export function JobScreen({ id, title, children, action }: JobScreenProps) {
  const { t } = useTranslation();
  // Wrapped in an object to tell "not found" (job: null) apart from "not loaded yet".
  const load = useCallback(async () => ({ job: await fetchJob(id) }), [id]);
  const { data, error, loading, reload } = useFocusQuery(load);
  const job = data?.job ?? null;

  return (
    <Screen header={<TopBar title={title} left={<BackButton />} />} footer={job ? action : undefined}>
      {!data && loading ? <LoadingView /> : null}
      {error ? (
        <>
          <FormError messageKey={error} />
          <Button label={t('common.retry')} variant="secondary" onPress={reload} busy={loading} />
        </>
      ) : null}
      {data && !job ? <AppText muted>{t('jobs.notFound')}</AppText> : null}
      {job ? children(job) : null}
    </Screen>
  );
}
