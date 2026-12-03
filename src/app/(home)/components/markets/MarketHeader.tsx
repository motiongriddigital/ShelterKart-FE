'use client';
import { Globe } from 'lucide-react';
import { MARKET_REGISTRY } from '@/constants/home';
import { useMarketSelection } from '@/hooks/useMarketSelection';
import { useT } from '@/hooks/useT';
import { LanguageSelect } from './LanguageSelect';

/** Where the search looks and in which language: the chosen country, its land registry, and the language choice. */
export function MarketHeader() {
  const t = useT();
  const { market, label } = useMarketSelection();
  const registry = MARKET_REGISTRY[market];

  return (
    <div id="markets" className="scroll-mt-24 text-start">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <p
          className="flex flex-wrap items-center gap-x-2 gap-y-1 text-base text-[#f8fafc]"
          aria-live="polite"
        >
          <Globe className="size-5 text-[#d4a853]" aria-hidden="true" />
          {t('Where is the property?')}
          <strong className="font-display text-lg font-bold">{t(label)}</strong>
          {registry && (
            <span className="rounded-sm border border-[#d4a853] px-2 py-0.5 text-sm font-semibold text-[#d4a853]">
              {registry}
            </span>
          )}
        </p>
        <LanguageSelect />
      </div>
      <p className="mt-2 text-base text-[#f8fafc]">
        {t('Pick the country. The records we search and the price you pay follow your choice.')}
      </p>
    </div>
  );
}
