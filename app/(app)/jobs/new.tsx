import { router } from 'expo-router';
import { useCallback, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { AppText } from '@/components/AppText';
import { BackButton } from '@/components/BackButton';
import { Screen } from '@/components/Screen';
import { useCompanyId } from '@/features/auth/AuthProvider';
import { addJob, type JobValues } from '@/features/jobs/api';
import { emptyDraft } from '@/features/jobs/draft';
import { JobForm } from '@/features/jobs/JobForm';
import { zurichDate } from '@/lib/dates';

export default function NewJobScreen() {
  const { t } = useTranslation();
  const companyId = useCompanyId();
  const [initial] = useState(() => emptyDraft(zurichDate()));
  const save = useCallback(
    async (values: JobValues) => {
      const id = await addJob(companyId, values);
      // Show the saved job; "back" then returns to where the user came from.
      router.replace({ pathname: '/jobs/[id]', params: { id } });
    },
    [companyId],
  );

  return (
    <Screen>
      <BackButton />
      <AppText variant="title">{t('jobs.newTitle')}</AppText>
      <JobForm initial={initial} onSave={save} />
    </Screen>
  );
}
