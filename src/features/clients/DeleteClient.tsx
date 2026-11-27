import { useCallback, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { Button } from '@/components/Button';
import { ConfirmDialog } from '@/components/ConfirmDialog';
import { FormError } from '@/components/FormError';
import { deleteClient, type Client } from '@/features/clients/api';
import { useAsyncAction } from '@/lib/useAsyncAction';

// "Delete client" button with confirmation.
export function DeleteClient({ client, onDeleted }: { client: Client; onDeleted: () => void }) {
  const { t } = useTranslation();
  const [asking, setAsking] = useState(false);
  const remove = useAsyncAction(
    useCallback(async () => {
      try {
        await deleteClient(client.id);
      } finally {
        setAsking(false);
      }
      onDeleted();
    }, [client.id, onDeleted]),
  );

  return (
    <>
      <FormError messageKey={remove.error} />
      <Button label={t('clients.delete')} variant="danger" onPress={() => setAsking(true)} />
      <ConfirmDialog
        visible={asking}
        title={t('clients.deleteTitle', { name: client.display_name })}
        text={t('clients.deleteText')}
        confirmLabel={t('common.delete')}
        busy={remove.busy}
        onConfirm={() => remove.run()}
        onCancel={() => setAsking(false)}
      />
    </>
  );
}
