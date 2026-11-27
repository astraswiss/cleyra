import { useCallback, useState, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';

import { Button } from '@/components/Button';
import { FormError } from '@/components/FormError';
import { TextField } from '@/components/TextField';
import type { ClientValues } from '@/features/clients/api';
import { toValues, type ClientDraft } from '@/features/clients/draft';
import { useAsyncAction } from '@/lib/useAsyncAction';

type ClientFormProps = {
  initial: ClientDraft;
  onSave: (values: ClientValues) => Promise<void>;
  /** Extra actions below the save button, e.g. delete. */
  children?: ReactNode;
};

// Fields of a client, used to create and to edit.
export function ClientForm({ initial, onSave, children }: ClientFormProps) {
  const { t } = useTranslation();
  const [draft, setDraft] = useState(initial);
  const save = useAsyncAction(useCallback(() => onSave(toValues(draft)), [onSave, draft]));
  const bind = (field: keyof ClientDraft) => ({
    value: draft[field],
    onChangeText: (text: string) => setDraft((current) => ({ ...current, [field]: text })),
  });

  return (
    <>
      <TextField {...bind('name')} label={t('clients.name')} maxLength={200} autoCapitalize="words" />
      <TextField
        {...bind('address')}
        label={t('clients.address')}
        placeholder={t('onboarding.companyAddressPlaceholder')}
        maxLength={500}
      />
      <TextField {...bind('phone')} label={t('clients.phone')} maxLength={50} keyboardType="phone-pad" />
      <TextField
        {...bind('email')}
        label={t('clients.email')}
        maxLength={320}
        keyboardType="email-address"
        autoCapitalize="none"
        autoCorrect={false}
      />
      <TextField {...bind('notes')} label={t('clients.notes')} maxLength={5000} multiline />
      <FormError messageKey={save.error} />
      <Button label={t('common.save')} onPress={() => save.run()} busy={save.busy} />
      {children}
    </>
  );
}
