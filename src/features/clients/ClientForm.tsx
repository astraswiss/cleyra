import { useCallback, useState, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';

import { AddressFields } from '@/components/AddressFields';
import { AppText } from '@/components/AppText';
import { Button } from '@/components/Button';
import { FormError } from '@/components/FormError';
import { ListGroup } from '@/components/ListGroup';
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
  const update = (changes: Partial<ClientDraft>) => setDraft((current) => ({ ...current, ...changes }));
  const bind = (field: keyof ClientDraft) => ({
    value: draft[field],
    onChangeText: (text: string) => update({ [field]: text }),
  });

  return (
    <>
      <ListGroup>
        <TextField
          {...bind('contact_name')}
          label={t('clients.contactName')}
          maxLength={200}
          autoCapitalize="words"
          autoComplete="name"
        />
        <TextField {...bind('company_name')} label={t('clients.companyName')} maxLength={200} />
      </ListGroup>
      <AppText variant="caption" muted>
        {t('clients.nameHint')}
      </AppText>
      <ListGroup>
        <AddressFields value={draft} onChange={update} />
      </ListGroup>
      <ListGroup>
        <TextField {...bind('phone')} label={t('clients.phone')} maxLength={50} keyboardType="phone-pad" />
        <TextField
          {...bind('email')}
          label={t('clients.email')}
          maxLength={320}
          keyboardType="email-address"
          autoCapitalize="none"
          autoCorrect={false}
        />
      </ListGroup>
      <ListGroup>
        <TextField {...bind('notes')} label={t('clients.notes')} maxLength={5000} multiline />
      </ListGroup>
      <FormError messageKey={save.error} />
      <Button label={t('common.save')} onPress={() => save.run()} busy={save.busy} />
      {children}
    </>
  );
}
