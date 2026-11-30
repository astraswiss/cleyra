import { StyleSheet } from 'react-native';

import { AppText } from '@/components/AppText';
import { ListGroup } from '@/components/ListGroup';
import { Section } from '@/components/Section';
import type { JobSummary } from '@/features/jobs/api';
import { JobList } from '@/features/jobs/JobList';
import { formatDayMonth } from '@/lib/dates';
import { spacing } from '@/theme';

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
      {jobs.length === 0 ? (
        <ListGroup>
          <AppText muted style={styles.empty}>
            {emptyText}
          </AppText>
        </ListGroup>
      ) : (
        <JobList jobs={jobs} />
      )}
    </Section>
  );
}

const styles = StyleSheet.create({
  empty: { padding: spacing.md },
});
