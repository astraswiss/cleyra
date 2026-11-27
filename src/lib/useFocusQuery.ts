import { useFocusEffect } from 'expo-router';
import { useCallback, useRef, useState } from 'react';

import { getMessageKey, type MessageKey } from '@/lib/errors';

// Loads data every time the screen comes into view (so changes made elsewhere show up).
// Old data stays visible while reloading. `load` must be memoized with useCallback.
export function useFocusQuery<T>(load: () => Promise<T>) {
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState<MessageKey | null>(null);
  const [loading, setLoading] = useState(true);
  const latest = useRef(0);

  const reload = useCallback(async () => {
    const request = ++latest.current;
    setLoading(true);
    try {
      const result = await load();
      if (request !== latest.current) return; // a newer request is running
      setData(result);
      setError(null);
    } catch (caught) {
      if (request === latest.current) setError(getMessageKey(caught));
    } finally {
      if (request === latest.current) setLoading(false);
    }
  }, [load]);

  useFocusEffect(
    useCallback(() => {
      void reload();
    }, [reload]),
  );

  return { data, error, loading, reload };
}
