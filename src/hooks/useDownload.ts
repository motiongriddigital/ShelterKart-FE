'use client';
import { useCallback } from 'react';
import { IS_DEMO } from '@/configs/env';
import { useModalStore } from '@/store/modal';
import { useDownloadStore } from '@/store/download';
import type { PdfFile } from '@/types/download';
import { startDownload } from '@/utils/download';

/**
 * Every PDF goes through here. A reader who already left their details in this browser, and the demo (no back
 * end), get the file at once; anyone else is first asked for name, e-mail and phone in a dialog, which opens at once.
 * `proceed` is how the file is fetched when it may be (a link by default).
 */
export function useDownload() {
  const openModal = useModalStore((s) => s.open);
  const askFor = useDownloadStore((s) => s.askFor);

  return useCallback(
    async (file: PdfFile, proceed: (file: PdfFile) => void = startDownload) => {
      if (IS_DEMO) return proceed(file);
      await useDownloadStore.persist.rehydrate();
      if (useDownloadStore.getState().details) return proceed(file);
      askFor({ file, proceed });
      openModal('downloadModal');
    },
    [askFor, openModal],
  );
}
