import { AppText } from '@/components/AppText';
import { Card } from '@/components/Card';
import type { JobSummary } from '@/features/jobs/api';
import { JobList } from '@/features/jobs/JobList';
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
      <JobList jobs={jobs} />
    </Card>
  );
}
