import { GroupNote } from '@/components/GroupNote';
import { Section } from '@/components/Section';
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
    <Section title={`${title} · ${formatDayMonth(date)}`}>
      {jobs.length === 0 ? <GroupNote muted text={emptyText} /> : <JobList jobs={jobs} />}
    </Section>
  );
}
