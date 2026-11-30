import { router, useLocalSearchParams } from 'expo-router';
import { useTranslation } from 'react-i18next';

import { AppText } from '@/components/AppText';
import { Button } from '@/components/Button';
import { JobDetails } from '@/features/jobs/JobDetails';
import { JobScreen } from '@/features/jobs/JobScreen';

// Job detail.
export default function JobDetailScreen() {
  const { t } = useTranslation();
  const { id } = useLocalSearchParams<{ id: string }>();

  return (
    <JobScreen id={id} title={t('jobs.detailTitle')}>
      {(job) => (
        <>
          {/* The job's own title can be long, so it stays big in the content. */}
          <AppText variant="title">{job.title}</AppText>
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
