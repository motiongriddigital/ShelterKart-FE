'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import { adminErrorMessage, authed } from '@/services/adminPeople';
import { useAdminSession } from '@/store/adminSession';

export type QueryStatus = 'idle' | 'loading' | 'ready' | 'error';

export type AdminQuery<T> = {
  /** True when the operator is signed in to a real server. In the demo nothing is fetched and the screen draws its sample data. */
  live: boolean;
  data: T | null;
  status: QueryStatus;
  error: string;
  reload: () => void;
};

/**
 * One GET to the admin API, loaded when the screen opens and again whenever `path` changes. `null` waits.
 * A slow answer to an old path never replaces the answer to the current one. `refreshMs` reloads quietly in the background.
 */
export function useAdminQuery<T>(
  path: string | null,
  { refreshMs }: { refreshMs?: number } = {},
): AdminQuery<T> {
  const live = useAdminSession((s) => s.mode === 'live');
  const [data, setData] = useState<T | null>(null);
  const [status, setStatus] = useState<QueryStatus>('idle');
  const [error, setError] = useState('');
  const [tick, setTick] = useState(0);
  const loaded = useRef<string | null>(null);

  useEffect(() => {
    if (!live || !path) return;
    let current = true;
    const quiet = loaded.current === path;
    if (!quiet) setStatus('loading');
    authed<T>(path).then(
      (d) => {
        if (!current) return;
        loaded.current = path;
        setData(d);
        setStatus('ready');
        setError('');
      },
      (e: unknown) => {
        if (!current) return;
        if (quiet) return;
        setStatus('error');
        setError(adminErrorMessage(e));
      },
    );
    return () => {
      current = false;
    };
  }, [live, path, tick]);

  useEffect(() => {
    if (!live || !path || !refreshMs) return;
    const timer = setInterval(() => {
      if (!document.hidden) setTick((t) => t + 1);
    }, refreshMs);
    return () => clearInterval(timer);
  }, [live, path, refreshMs]);

  const reload = useCallback(() => {
    loaded.current = null;
    setTick((t) => t + 1);
  }, []);

  return { live, data, status, error, reload };
}
