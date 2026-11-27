import { router, useLocalSearchParams } from 'expo-router';
import { useTranslation } from 'react-i18next';

import { Button } from '@/components/Button';
import { JobDetails } from '@/features/jobs/JobDetails';
import { JobScreen } from '@/features/jobs/JobScreen';

// Job detail.
export default function JobDetailScreen() {
  const { t } = useTranslation();
  const { id } = useLocalSearchParams<{ id: string }>();

  return (
    <JobScreen id={id} title={(job) => job?.title ?? t('jobs.detailTitle')}>
      {(job) => (
        <>
          <JobDetails job={job} />
          <Button
            label={t('common.edit')}
            onPress={() => router.push({ pathname: '/jobs/[id]/edit', params: { id } })}
          />
        </>
      )}
    </JobScreen>
  );
}
