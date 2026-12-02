import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import type { DownloadDetails, PdfFile } from '@/types/download';

type Waiting = { file: PdfFile; proceed: (file: PdfFile) => void };

type DownloadState = {
  /** Who the reader said they are; kept in this browser so the next PDF does not ask again. */
  details?: DownloadDetails;
  /** The PDF waiting for the details dialog to be filled in. Never stored. */
  waiting?: Waiting;
  askFor: (waiting: Waiting) => void;
  /** Saves the details and returns the PDF that was waiting. */
  save: (details: DownloadDetails) => Waiting | undefined;
};

// Hydration is manual: `useDownload` calls `useDownloadStore.persist.rehydrate()` when a PDF is asked for, so the
// server and client render the same first frame.
export const useDownloadStore = create<DownloadState>()(
  persist(
    (set, get) => ({
      details: undefined,
      waiting: undefined,
      askFor: (waiting) => set({ waiting }),
      save: (details) => {
        const { waiting } = get();
        set({ details, waiting: undefined });
        return waiting;
      },
    }),
    {
      name: 'sk-download-details',
      storage: createJSONStorage(() => localStorage),
      skipHydration: true,
      partialize: ({ details }) => ({ details }),
    },
  ),
);
