import { router, useLocalSearchParams } from 'expo-router';
import { useCallback } from 'react';
import { useTranslation } from 'react-i18next';

import { DeleteAction } from '@/components/DeleteAction';
import { deleteJob, updateJob, type JobValues } from '@/features/jobs/api';
import { toDraft } from '@/features/jobs/draft';
import { JobForm } from '@/features/jobs/JobForm';
import { JobScreen } from '@/features/jobs/JobScreen';
import { formatDate } from '@/lib/dates';
import { goBackOr } from '@/lib/navigation';

// After deleting, close both the edit and the detail screen of the job that is gone.
function leaveDeletedJob() {
  if (router.canDismiss()) router.dismissAll();
  else router.replace('/');
}

export default function EditJobScreen() {
  const { t } = useTranslation();
  const { id } = useLocalSearchParams<{ id: string }>();
  const save = useCallback(
    async (values: JobValues) => {
      await updateJob(id, values);
      goBackOr({ pathname: '/jobs/[id]', params: { id } });
    },
    [id],
  );
  const remove = useCallback(() => deleteJob(id), [id]);

  return (
    <JobScreen id={id} title={() => t('jobs.editTitle')}>
      {(job) => (
        // The key keeps what the user typed when the data reloads in the background.
        <JobForm key={job.id} initial={toDraft(job)} onSave={save}>
          <DeleteAction
            label={t('jobs.delete')}
            confirmTitle={t('jobs.deleteTitle')}
            confirmText={t('jobs.deleteText', {
              title: job.title,
              client: job.client.display_name,
              date: formatDate(job.date),
            })}
            onDelete={remove}
            onDeleted={leaveDeletedJob}
          />
        </JobForm>
      )}
    </JobScreen>
  );
}
