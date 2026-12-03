import { EVIDENCE_NODES } from '@/constants/home';
import { getT } from '@/i18n/server';
import { RotatingTagline } from './RotatingTagline';

/** The top of the page, all text: a line that turns through the promises, and what the service is. */
export async function Nameplate() {
  const t = await getT();
  return (
    <header className="mx-auto max-w-3xl px-4 pt-8 text-center md:px-8 md:pt-10">
      <RotatingTagline lines={EVIDENCE_NODES.map((n) => n.label)} />
      <p className="mt-4 text-xl font-bold text-[#f8fafc]">
        {t('Property & Builder Trust Assessments')}
      </p>
      <p className="mx-auto mt-2 max-w-2xl text-base leading-normal text-[#f8fafc]">
        {t(
          'Independent assessments of properties and the real estate developers behind them, with every claim traced to its public source.',
        )}
      </p>
    </header>
  );
}
