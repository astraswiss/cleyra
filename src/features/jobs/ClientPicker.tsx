import { router } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { Button } from '@/components/Button';
import { SelectField } from '@/components/SelectField';
import { Sheet } from '@/components/Sheet';
import { ClientOptions } from '@/features/jobs/ClientOptions';
import type { JobDraft } from '@/features/jobs/draft';

type ClientPickerProps = {
  value: JobDraft['client'];
  onChange: (client: NonNullable<JobDraft['client']>) => void;
};

// Field to choose the client of a job, with a shortcut to create a new one.
export function ClientPicker({ value, onChange }: ClientPickerProps) {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);

  return (
    <>
      <SelectField
        label={t('jobs.client')}
        value={value?.name ?? null}
        placeholder={t('jobs.chooseClient')}
        onPress={() => setOpen(true)}
      />
      <Sheet visible={open} title={t('jobs.chooseClient')} onClose={() => setOpen(false)}>
        {open ? (
          <ClientOptions
            onSelect={(client) => {
              onChange({ id: client.id, name: client.display_name });
              setOpen(false);
            }}
          />
        ) : null}
        <Button
          label={t('clients.new')}
          variant="secondary"
          onPress={() => {
            // The job form stays open underneath; the new client appears when picking again.
            setOpen(false);
            router.push('/clients/new');
          }}
        />
      </Sheet>
    </>
  );
}
