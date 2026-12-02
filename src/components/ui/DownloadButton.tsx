'use client';
import type { ComponentProps } from 'react';
import { Button } from '@/components/ui/Button';
import { useDownload } from '@/hooks/useDownload';
import type { PdfFile } from '@/types/download';

type Props = Omit<ComponentProps<typeof Button>, 'onClick'> & { file: PdfFile };

/** A button that downloads a PDF, asking a signed-out reader for their details first. */
export function DownloadButton({ file, ...rest }: Props) {
  const download = useDownload();
  return <Button type="button" onClick={() => download(file)} {...rest} />;
}
