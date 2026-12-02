'use client';
import { useCallback } from 'react';
import { useDownload } from '@/hooks/useDownload';
import { track } from '@/services/track';
import { IS_DEMO } from '@/configs/env';
import { useModalStore } from '@/store/modal';
import { startDownload } from '@/utils/download';

export const GUIDE_URL = '/guide/index.html';
const GUIDE_FILENAME = 'ShelterKart-Home-Buying-Guide.pdf';
const GUIDE_SHARE_TEXT =
  'Before you visit a property, ask these 25 questions. Free, from ShelterKart:';

/** The free Home Buying Guide: open it in the reader, download the PDF, or share the question card. */
export function useGuide() {
  const open = useModalStore((s) => s.open);
  const download = useDownload();

  const openGuide = useCallback(
    (chapter?: string) => {
      track('guide_open', { detail: chapter ?? 'start' });
      open('guideModal');
    },
    [open],
  );

  // The PDF is for readers who have left their details; the reader itself stays open to everyone.
  const fetchGuidePdf = useCallback(async () => {
    if (!IS_DEMO) {
      try {
        const r = await fetch('/guide/pdf', { method: 'HEAD' });
        if (r.ok) return startDownload({ href: '/guide/pdf', filename: GUIDE_FILENAME });
      } catch {
        /* fall through to the reader */
      }
    }
    // The server has no PDF here: open the reader, whose own Print gives the same document.
    openGuide();
  }, [openGuide]);

  const downloadGuide = useCallback(() => {
    track('guide_download');
    return download({ href: '/guide/pdf', filename: GUIDE_FILENAME }, fetchGuidePdf);
  }, [download, fetchGuidePdf]);

  const shareHref = useCallback(() => {
    const url = `${window.location.origin}/guide`;
    return `https://wa.me/?text=${encodeURIComponent(`${GUIDE_SHARE_TEXT} ${url}`)}`;
  }, []);

  const trackShare = useCallback((from: string) => track('guide_share', { detail: from }), []);

  return { openGuide, downloadGuide, shareHref, trackShare };
}
