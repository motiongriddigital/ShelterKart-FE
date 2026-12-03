import { Flag } from '@/components/ui/Flag';
import { getT } from '@/i18n/server';
import type { Market } from '@/types/market';
import { MarqueeTrack } from './MarqueeTrack';

const Stop = ({ m }: { m: Market }) => (
  <li className="flex items-center gap-2 whitespace-nowrap px-4 font-mono text-base font-bold text-[#c9a255]">
    <Flag code={m.code} className="block size-8 overflow-hidden rounded-full [&>svg]:size-full" />
    {m.flag}
    <span aria-hidden="true" className="ms-4 text-[#2a3548]">
      ·
    </span>
  </li>
);

/** Every jurisdiction covered, on two slow lines moving in opposite directions. */
export async function Marquee({ markets }: { markets: Market[] }) {
  const t = await getT();
  return (
    <section
      aria-label={t('Countries we cover')}
      className="mx-auto mt-10 grid max-w-[1120px] gap-3 py-2"
    >
      <MarqueeTrack direction="fwd">
        {markets.map((m) => (
          <Stop key={m.code} m={m} />
        ))}
      </MarqueeTrack>
      <MarqueeTrack direction="rev">
        {[...markets].reverse().map((m) => (
          <Stop key={m.code} m={m} />
        ))}
      </MarqueeTrack>
    </section>
  );
}
