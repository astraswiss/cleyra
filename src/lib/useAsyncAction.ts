import { useCallback, useRef, useState } from 'react';

import { getMessageKey, type MessageKey } from '@/lib/errors';

// Runs an async action (e.g. a form submit) with a busy flag and a translated error.
// Ignores new calls while one is still running, so double taps do nothing.
export function useAsyncAction<Args extends unknown[]>(action: (...args: Args) => Promise<void>) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<MessageKey | null>(null);
  const running = useRef(false);

  const run = useCallback(
    async (...args: Args) => {
      if (running.current) return;
      running.current = true;
      setBusy(true);
      setError(null);
      try {
        await action(...args);
      } catch (caught) {
        setError(getMessageKey(caught));
      } finally {
        running.current = false;
        setBusy(false);
      }
    },
    [action],
  );

  return { run, busy, error };
}
