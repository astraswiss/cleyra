import { router } from 'expo-router';

import { AppText } from '@/components/AppText';
import { Card } from '@/components/Card';
import { JobCard } from '@/components/JobCard';
import type { JobSummary } from '@/features/jobs/api';
import { formatAddress } from '@/lib/address';
import { formatDayMonth } from '@/lib/dates';

type DayCardProps = {
  title: string;
  date: string;
  jobs: JobSummary[];
  emptyText: string;
};

// "Today" / "Tomorrow" message on the home screen.
export function DayCard({ title, date, jobs, emptyText }: DayCardProps) {
  return (
    <Card title={title} aside={formatDayMonth(date)}>
      {jobs.length === 0 ? <AppText muted>{emptyText}</AppText> : null}
      {jobs.map((job) => (
        <JobCard
          key={job.id}
          startTime={job.start_time}
          clientName={job.client.display_name}
          address={formatAddress(job.client) || null}
          onPress={() => router.push({ pathname: '/jobs/[id]', params: { id: job.id } })}
        />
      ))}
    </Card>
  );
}
