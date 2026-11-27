import type { Job, JobValues } from '@/features/jobs/api';
import { formatTime } from '@/lib/dates';
import { ValidationError } from '@/lib/errors';
import { durationToText, parseDuration, parseTime } from '@/lib/time';

// What the job form edits.
export type JobDraft = {
  client: { id: string; name: string } | null;
  title: string;
  date: string;
  time: string;
  duration: string;
  notes: string;
};

export function emptyDraft(date: string): JobDraft {
  return { client: null, title: '', date, time: '', duration: '', notes: '' };
}

export function toDraft(job: Job): JobDraft {
  return {
    client: { id: job.client_id, name: job.client.display_name },
    title: job.title,
    date: job.date,
    time: job.start_time ? formatTime(job.start_time) : '',
    duration: job.duration_minutes ? durationToText(job.duration_minutes) : '',
    notes: job.notes ?? '',
  };
}

// Validates and cleans the form. Client, title and date are required.
export function toValues(draft: JobDraft): JobValues {
  if (!draft.client) throw new ValidationError('validation.clientRequired');
  const title = draft.title.trim();
  if (!title) throw new ValidationError('validation.titleRequired');
  const start_time = parseTime(draft.time);
  if (start_time === undefined) throw new ValidationError('validation.timeInvalid');
  const duration_minutes = parseDuration(draft.duration);
  if (duration_minutes === undefined) throw new ValidationError('validation.durationInvalid');

  return {
    client_id: draft.client.id,
    title,
    date: draft.date,
    start_time,
    duration_minutes,
    notes: draft.notes.trim() || null,
  };
}
