import { useCallback, useState, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { Platform } from 'react-native';

import { Button } from '@/components/Button';
import { DateField } from '@/components/DateField';
import { FormError } from '@/components/FormError';
import { TextField } from '@/components/TextField';
import type { JobValues } from '@/features/jobs/api';
import { ClientPicker } from '@/features/jobs/ClientPicker';
import { toValues, type JobDraft } from '@/features/jobs/draft';
import { DurationField } from '@/features/jobs/DurationField';
import { parseTime } from '@/lib/time';
import { useAsyncAction } from '@/lib/useAsyncAction';

type JobFormProps = {
  initial: JobDraft;
  onSave: (values: JobValues) => Promise<void>;
  /** Extra actions below the save button, e.g. delete. */
  children?: ReactNode;
};

// Fields of a job, used to create and to edit.
export function JobForm({ initial, onSave, children }: JobFormProps) {
  const { t } = useTranslation();
  const [draft, setDraft] = useState(initial);
  const save = useAsyncAction(useCallback(() => onSave(toValues(draft)), [onSave, draft]));
  const update = (changes: Partial<JobDraft>) => setDraft((current) => ({ ...current, ...changes }));

  return (
    <>
      <ClientPicker value={draft.client} onChange={(client) => update({ client })} />
      <TextField
        label={t('jobs.title')}
        placeholder={t('jobs.titlePlaceholder')}
        value={draft.title}
        onChangeText={(title) => update({ title })}
        maxLength={200}
      />
      <DateField label={t('jobs.date')} value={draft.date} onChange={(date) => update({ date })} />
      <TextField
        label={t('jobs.startTime')}
        placeholder={t('jobs.timePlaceholder')}
        value={draft.time}
        onChangeText={(time) => update({ time })}
        // "830" becomes "08:30" when leaving the field.
        onBlur={() => update({ time: parseTime(draft.time) ?? draft.time })}
        keyboardType={Platform.OS === 'ios' ? 'numbers-and-punctuation' : 'numeric'}
        maxLength={5}
      />
      <DurationField value={draft.duration} onChange={(duration) => update({ duration })} />
      <TextField
        label={t('jobs.notes')}
        value={draft.notes}
        onChangeText={(notes) => update({ notes })}
        maxLength={5000}
        multiline
      />
      <FormError messageKey={save.error} />
      <Button label={t('common.save')} onPress={() => save.run()} busy={save.busy} />
      {children}
    </>
  );
}
