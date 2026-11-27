import { useCallback, useMemo, useState } from 'react';

import { fetchJobsBetween } from '@/features/jobs/api';
import { addDays, addMonths, startOfMonth, zurichDate } from '@/lib/dates';
import { useFocusQuery } from '@/lib/useFocusQuery';

// State of the calendar screen: the selected day and the jobs of its month.
export function useCalendar(companyId: string) {
  const [date, setDate] = useState(() => zurichDate());
  const month = startOfMonth(date);
  const today = zurichDate();

  // The whole month is loaded, so tapping a day is instant.
  const load = useCallback(
    async () => ({
      month,
      jobs: await fetchJobsBetween(companyId, month, addDays(addMonths(month, 1), -1)),
    }),
    [companyId, month],
  );
  const query = useFocusQuery(load);
  // Never show the jobs of another month while loading.
  const jobs = query.data?.month === month ? query.data.jobs : null;
  const marked = useMemo(() => new Set(jobs?.map((job) => job.date)), [jobs]);

  // Changing month selects today if it is in that month, otherwise the first day.
  const showMonth = (next: string) => setDate(next === startOfMonth(today) ? today : next);

  return { date, setDate, month, showMonth, today, marked, jobs, ...query };
}
