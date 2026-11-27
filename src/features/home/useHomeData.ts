import { useCallback } from 'react';

import { hasClients } from '@/features/clients/api';
import { fetchJobsBetween } from '@/features/jobs/api';
import { addDays, zurichDate } from '@/lib/dates';
import { useFocusQuery } from '@/lib/useFocusQuery';

// Everything the home screen shows: today's and tomorrow's jobs.
export function useHomeData(companyId: string) {
  const load = useCallback(async () => {
    const today = zurichDate();
    const tomorrow = addDays(today, 1);
    const [jobs, anyClient] = await Promise.all([
      fetchJobsBetween(companyId, today, tomorrow),
      hasClients(companyId),
    ]);
    return {
      today: { date: today, jobs: jobs.filter((job) => job.date === today) },
      tomorrow: { date: tomorrow, jobs: jobs.filter((job) => job.date === tomorrow) },
      hasClients: anyClient,
    };
  }, [companyId]);

  return useFocusQuery(load);
}
