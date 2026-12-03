'use client';
import { useEffect, useState } from 'react';
import { useT } from '@/hooks/useT';

const EVERY_MS = 3200;

/** The service's promises, one line at a time under the name. Decorative: the same words sit in the cards below, so it is hidden from screen readers and holds still for a reader who asked for less motion. */
export function RotatingTagline({ lines }: { lines: string[] }) {
  const t = useT();
  const [i, setI] = useState(0);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const id = setInterval(() => setI((n) => (n + 1) % lines.length), EVERY_MS);
    return () => clearInterval(id);
  }, [lines.length]);

  return (
    <p aria-hidden="true" className="h-7 text-lg font-semibold tracking-wide text-[#d4a853]">
      <span key={i} className="inline-block animate-tagline-in motion-reduce:animate-none">
        {t(lines[i])}
      </span>
    </p>
  );
}
