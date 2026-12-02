import type { PdfFile } from '@/types/download';

/** Saves a file the browser already may fetch: a link with `download`, clicked and removed. */
export function startDownload({ href, filename }: PdfFile) {
  const a = document.createElement('a');
  a.href = href;
  a.download = filename;
  document.body.append(a);
  a.click();
  a.remove();
}
