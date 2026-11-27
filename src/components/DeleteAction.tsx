import { useCallback, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { Button } from '@/components/Button';
import { ConfirmDialog } from '@/components/ConfirmDialog';
import { FormError } from '@/components/FormError';
import { useAsyncAction } from '@/lib/useAsyncAction';

type DeleteActionProps = {
  label: string;
  confirmTitle: string;
  confirmText: string;
  onDelete: () => Promise<void>;
  /** Called after a successful delete, e.g. to leave the screen. */
  onDeleted: () => void;
};

// A "delete" button that asks for confirmation first.
export function DeleteAction({ label, confirmTitle, confirmText, onDelete, onDeleted }: DeleteActionProps) {
  const { t } = useTranslation();
  const [asking, setAsking] = useState(false);
  const remove = useAsyncAction(
    useCallback(async () => {
      try {
        await onDelete();
      } finally {
        setAsking(false);
      }
      onDeleted();
    }, [onDelete, onDeleted]),
  );

  return (
    <>
      <FormError messageKey={remove.error} />
      <Button label={label} variant="danger" onPress={() => setAsking(true)} />
      <ConfirmDialog
        visible={asking}
        title={confirmTitle}
        text={confirmText}
        confirmLabel={t('common.delete')}
        busy={remove.busy}
        onConfirm={() => remove.run()}
        onCancel={() => setAsking(false)}
      />
    </>
  );
}
