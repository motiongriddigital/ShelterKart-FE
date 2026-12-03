'use client';
import { useCallback, useRef } from 'react';
import { Mic, Search } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { IS_DEMO } from '@/configs/env';
import { useDossierFlow } from '@/hooks/useDossierFlow';
import { SAMPLE_DOSSIERS } from '@/constants/samples';
import { usePreferences } from '@/store/preferences';
import { inMarket } from '@/utils/country';
import { useOutsideClick } from '@/hooks/useOutsideClick';
import { useSearch } from '@/hooks/useSearch';
import { useT } from '@/hooks/useT';
import { useVoiceSearch } from '@/hooks/useVoiceSearch';
import { cn } from '@/utils/cn';
import { MarketHeader } from '../markets/MarketHeader';
import { MarketSelect } from '../markets/MarketSelect';
import { ReportPanel } from '../report/ReportPanel';
import { SampleLinks } from './SampleLinks';
import { SuggestPanel } from './SuggestPanel';
import { VoicePanel } from './VoicePanel';

/** The search box and everything it opens: suggestions, voice, the sample reports and the report itself. */
export function SearchPanel() {
  const t = useT();
  const cardRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const { investigate } = useDossierFlow();
  const search = useSearch({ onDossier: investigate });
  const { hide, setQuery, submit } = search;
  const market = usePreferences((st) => st.market);
  const example = SAMPLE_DOSSIERS.find((x) => inMarket(x.home, market) && x.home)?.title;

  useOutsideClick(cardRef, hide);

  const focusInput = useCallback(() => inputRef.current?.focus(), []);
  const voice = useVoiceSearch({ onSearch: submit, onEdit: setQuery, focusInput });

  return (
    <section id="search" className="relative scroll-mt-24 px-4 pt-10 pb-8 md:px-8">
      <div
        ref={cardRef}
        className="mx-auto max-w-[1120px] rounded-lg border border-[#2a3548] bg-[#131c2b] p-4 md:p-6"
      >
        <MarketHeader />
        <label htmlFor="searchInput" className="sr-only">
          {t('Search a property or builder')}
        </label>

        <div className="mt-4 flex flex-wrap items-center gap-2 sm:flex-nowrap">
          <MarketSelect />
          <div className="flex min-w-0 flex-1 basis-full items-center gap-1 rounded-md border border-[#2a3548] bg-[#0b111b] p-1 focus-within:border-[#d4a853] sm:basis-0">
            <Search className="ms-2 size-5 shrink-0 text-[#f8fafc]" aria-hidden="true" />
            <input
              ref={inputRef}
              type="search"
              id="searchInput"
              enterKeyHint="search"
              placeholder={
                example
                  ? t('For example: {name}', { name: example })
                  : t('Type the name of a project or a builder')
              }
              autoComplete="off"
              value={search.query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && submit()}
              className="min-w-0 flex-1 bg-transparent px-1 py-2.5 text-lg text-[#f8fafc] outline-none placeholder:text-[#f8fafc]/60"
            />
            <button
              type="button"
              aria-label={t('Speak your search')}
              title={t('Speak your search')}
              aria-pressed={voice.listening}
              onClick={voice.toggle}
              className={cn(
                'flex h-11 shrink-0 items-center gap-1.5 rounded-md px-3 text-base font-medium text-[#f8fafc] hover:bg-[#1a2538]',
                voice.listening && 'bg-rose-950 text-rose-300',
              )}
            >
              <Mic className="size-5" aria-hidden="true" />
              <span className="hidden sm:inline">{t('Speak')}</span>
            </button>
          </div>
          <Button
            variant="gold"
            size="lg"
            onClick={() => submit()}
            disabled={search.researching}
            className="w-full text-base sm:w-auto"
          >
            <Search className="size-5" aria-hidden="true" />
            {search.researching ? t('Searching…') : t('Search')}
          </Button>
        </div>

        <div className="text-start">
          <SuggestPanel
            view={search.view}
            visible={search.visible}
            onDidYouMean={search.pickDidYouMean}
            onPick={search.showRecord}
            onBack={search.backToResults}
            onChoose={search.choose}
          />
          <VoicePanel
            panel={voice.panel}
            onAllow={voice.requestMic}
            onTypeInstead={voice.typeInstead}
            onConfirm={voice.confirm}
            onEdit={voice.edit}
          />
        </div>

        <p className="mt-3 text-start text-base text-[#f8fafc]">
          {t('Searching is free. You only pay if you choose to unlock the full report.')}
        </p>

        {IS_DEMO && <SampleLinks />}
      </div>

      <div className="mx-auto mt-6 max-w-5xl">
        <ReportPanel />
      </div>
    </section>
  );
}
