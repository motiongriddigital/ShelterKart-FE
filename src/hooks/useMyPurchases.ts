'use client';
import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useState } from 'react';
import { PURCHASES_PATH } from '@/constants/account';
import { signInPath } from '@/constants/auth';
import { getMyReports } from '@/services/account';
import type { MyReport } from '@/types/auth';
import { isAuthRequired } from '@/utils/apiErrors';

/** The reader's reports, newest first. A signed-out visitor is sent to sign-in and returns here. */
export function useMyPurchases() {
  const router = useRouter();
  const [reports, setReports] = useState<MyReport[]>([]);
  const [status, setStatus] = useState<'loading' | 'ready' | 'failed'>('loading');

  const load = useCallback(async () => {
    setStatus('loading');
    try {
      setReports((await getMyReports()).reports);
      setStatus('ready');
    } catch (err) {
      if (isAuthRequired(err)) return router.replace(signInPath(PURCHASES_PATH));
      setStatus('failed');
    }
  }, [router]);

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- loads once, when the page opens
  }, []);

  return { reports, status, load };
}
