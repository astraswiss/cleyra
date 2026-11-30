import { router } from 'expo-router';

import { JobCard } from '@/components/JobCard';
import { ListGroup } from '@/components/ListGroup';
import type { JobSummary } from '@/features/jobs/api';
import { formatAddress } from '@/lib/address';

// Jobs of a day (home and calendar); tapping one opens the job.
export function JobList({ jobs }: { jobs: JobSummary[] }) {
  if (jobs.length === 0) return null;

  return (
    <ListGroup>
      {jobs.map((job) => (
        <JobCard
          key={job.id}
          startTime={job.start_time}
          clientName={job.client.display_name}
          address={formatAddress(job.client) || null}
          onPress={() => router.push({ pathname: '/jobs/[id]', params: { id: job.id } })}
        />
      ))}
    </ListGroup>
  );
}
