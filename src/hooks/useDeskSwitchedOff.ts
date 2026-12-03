'use client';
import { useEffect, useState } from 'react';
import { social } from '@/services/social';
import { useDeskAuth } from '@/hooks/useDeskAuth';

/** True while the server says the marketing desk is switched off (503), and until a live server has answered at all. */
export function useDeskSwitchedOff() {
  const auth = useDeskAuth();
  const [off, setOff] = useState(auth.mode === 'live');

  useEffect(() => {
    if (auth.mode !== 'live') return setOff(false);
    let current = true;
    social.status(auth).then((r) => current && setOff(r.status === 503));
    return () => {
      current = false;
    };
  }, [auth]);

  return off;
}
