'use client';
import { useState } from 'react';
import { FileText } from 'lucide-react';
import Link from 'next/link';
import { SAMPLE_DOSSIERS } from '@/constants/samples';
import { useDossierFlow } from '@/hooks/useDossierFlow';
import { useT } from '@/hooks/useT';
import { MARKETS } from '@/constants/markets';
import { usePreferences } from '@/store/preferences';
import { inMarket } from '@/utils/country';

/** "Read a full sample report": one link per reference report, one per country. */
export function SampleLinks() {
  const t = useT();
  const { showFull } = useDossierFlow();
  const market = usePreferences((s) => s.market);
  const [all, setAll] = useState(false);
  // The samples of the selected country first; the others only when asked for.
  const mine = SAMPLE_DOSSIERS.filter((x) => inMarket(x.home, market));
  const shown = all ? SAMPLE_DOSSIERS : mine;
  return (
    <div
      id="samples"
      className="scroll-mt-24 mt-5 flex flex-wrap items-center justify-center gap-2 text-start"
    >
      <p className="text-sm font-bold text-slate-600">
        {mine.length || all
          ? t('Read a full sample report:')
          : t('No sample report for {country} yet.', { country: t(MARKETS[market].label) })}
      </p>
      {shown.map((x) => (
        <Link
          key={x.id}
          href={x.reportSlug ? `/report/${x.reportSlug}` : `/samples/${x.id}`}
          onClick={(e) => {
            e.preventDefault();
            showFull(x.id);
          }}
          className="inline-flex items-center gap-1.5 rounded-md border border-blue-100 bg-blue-50 px-2.5 py-1.5 text-sm font-medium text-blue-800 transition-colors hover:bg-blue-100"
        >
          <FileText className="size-3" aria-hidden="true" />
          {t(x.city)}
          {t(', ')}
          {t(x.country)}
        </Link>
      ))}
      {!all && mine.length < SAMPLE_DOSSIERS.length && (
        <button
          type="button"
          onClick={() => setAll(true)}
          className="text-sm font-medium text-blue-800 underline"
        >
          {t('Show samples from other countries')}
        </button>
      )}
    </div>
  );
}
