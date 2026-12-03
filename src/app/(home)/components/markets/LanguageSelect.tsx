'use client';
import { Languages } from 'lucide-react';
import { Select } from '@/components/ui/Field';
import { useLanguageSwitch } from '@/hooks/useLanguageSwitch';
import { useMarketSelection } from '@/hooks/useMarketSelection';
import { useT } from '@/hooks/useT';
import { isLang, langInfo } from '@/i18n';
import { DEFAULT_LANG, LANGUAGES, MARKET_LANGUAGES, type LangCode } from '@/i18n/languages';

/** Language select, the "translated with AI" note, and the selected market's own languages as quick choices. */
export function LanguageSelect() {
  const t = useT();
  const { market } = useMarketSelection();
  const { lang, setLanguage } = useLanguageSwitch();
  const info = langInfo(lang);

  // Offered wherever there is a real choice (India: Hindi or English); never forced.
  const choices = [...new Set([...(MARKET_LANGUAGES[market] ?? []), DEFAULT_LANG])].filter(
    (c): c is LangCode => isLang(c),
  );
  // Say exactly what checked the translation; never claim a review that did not happen.
  const said =
    info.review === 'native'
      ? t('Translated with AI and reviewed by a native speaker. The English original governs.')
      : t('Translated and checked with AI. The English original governs.');

  return (
    <div className="flex flex-col items-start gap-2 md:items-end">
      <label className="flex items-center gap-2 text-base text-[#f8fafc]">
        <Languages className="size-5 text-[#d4a853]" aria-hidden="true" />
        {t('Language')}
        <Select
          value={lang}
          onChange={(e) => setLanguage(e.target.value as LangCode)}
          className="h-11 w-auto border-[#2a3548] bg-[#131c2b] py-1.5 text-base text-[#f8fafc]"
        >
          {LANGUAGES.map((l) => (
            <option key={l.code} value={l.code}>
              {l.native}
            </option>
          ))}
        </Select>
      </label>

      {choices.length > 1 && (
        <div className="flex flex-wrap gap-1.5" aria-label={t('Language')}>
          {choices.map((c) => (
            <button
              key={c}
              type="button"
              lang={c}
              aria-pressed={c === lang}
              onClick={() => setLanguage(c)}
              className={`min-h-11 rounded-md border px-3 text-base font-medium ${
                c === lang
                  ? 'border-[#d4a853] bg-[#1a2538] text-[#f8fafc]'
                  : 'border-[#2a3548] text-[#f8fafc] hover:border-[#d4a853]'
              }`}
            >
              {langInfo(c).native}
            </button>
          ))}
        </div>
      )}

      {lang !== DEFAULT_LANG && (
        <p role="status" className="max-w-sm text-base leading-normal text-[#f8fafc] md:text-end">
          {said}{' '}
          <button
            type="button"
            onClick={() => setLanguage(DEFAULT_LANG)}
            className="min-h-11 font-semibold text-[#d4a853] underline"
          >
            {t('Show English')}
          </button>
        </p>
      )}
    </div>
  );
}
