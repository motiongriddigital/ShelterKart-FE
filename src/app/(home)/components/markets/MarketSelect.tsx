'use client';
import { useCallback, useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { Check, ChevronDown } from 'lucide-react';
import { Flag } from '@/components/ui/Flag';
import { useMarketSelection } from '@/hooks/useMarketSelection';
import { useOutsideClick } from '@/hooks/useOutsideClick';
import { useT } from '@/hooks/useT';
import type { MarketCode } from '@/types/market';
import { cn } from '@/utils/cn';
import { orderedMarkets } from '@/utils/markets';

const MARKETS = orderedMarkets();
const FLAG = 'block size-6 shrink-0 overflow-hidden rounded-full [&>svg]:size-full';

/** The country, chosen from one list of every market, each with its flag. A native select cannot show a flag, so this is a listbox. */
export function MarketSelect() {
  const t = useT();
  const { market, select } = useMarketSelection();
  const current = MARKETS.findIndex((m) => m.code === market);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(current);
  const root = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLUListElement>(null);

  const close = useCallback(() => setOpen(false), []);
  useOutsideClick(root, close);

  // Opening puts the keyboard in the list, on the chosen country, scrolled into view.
  useEffect(() => {
    if (!open) return;
    list.current?.focus();
    list.current?.children[active]?.scrollIntoView({ block: 'nearest' });
  }, [open, active]);

  const toggle = () => {
    setActive(current);
    setOpen((o) => !o);
  };
  const choose = (code: MarketCode) => {
    select(code);
    setOpen(false);
    root.current?.querySelector('button')?.focus();
  };

  const onKey = (e: KeyboardEvent) => {
    const last = MARKETS.length - 1;
    const move: Record<string, number> = {
      ArrowDown: Math.min(active + 1, last),
      ArrowUp: Math.max(active - 1, 0),
      Home: 0,
      End: last,
    };
    if (e.key in move) {
      e.preventDefault();
      setActive(move[e.key]);
    } else if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      choose(MARKETS[active].code);
    } else if (e.key === 'Escape' || e.key === 'Tab') {
      setOpen(false);
      if (e.key === 'Escape') root.current?.querySelector('button')?.focus();
    }
  };

  const shown = MARKETS[current];
  return (
    <div ref={root} className="relative w-full sm:w-64">
      <button
        type="button"
        aria-label={t('Country')}
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={toggle}
        className="flex h-12 w-full items-center gap-2 rounded-md border border-[#2a3548] bg-[#0b111b] px-3 text-start text-base text-[#f8fafc] hover:border-[#d4a853]"
      >
        <Flag code={shown.code} className={FLAG} />
        <span className="min-w-0 flex-1 truncate">{t(shown.label)}</span>
        <ChevronDown className="size-5 shrink-0 text-[#d4a853]" aria-hidden="true" />
      </button>
      {open && (
        <ul
          ref={list}
          role="listbox"
          tabIndex={-1}
          aria-label={t('Country')}
          aria-activedescendant={`market-${MARKETS[active].code}`}
          onKeyDown={onKey}
          className="absolute start-0 top-full z-30 mt-1 max-h-72 w-full min-w-64 overflow-y-auto rounded-md border border-[#2a3548] bg-[#131c2b] py-1 outline-none"
        >
          {MARKETS.map((m, i) => (
            <li
              key={m.code}
              id={`market-${m.code}`}
              role="option"
              aria-selected={m.code === market}
              onClick={() => choose(m.code)}
              onMouseEnter={() => setActive(i)}
              className={cn(
                'flex min-h-11 cursor-pointer items-center gap-2 px-3 text-base text-[#f8fafc]',
                i === active && 'bg-[#1a2538]',
              )}
            >
              <Flag code={m.code} className={FLAG} />
              <span className="flex-1">{t(m.label)}</span>
              {m.code === market && <Check className="size-4 text-[#d4a853]" aria-hidden="true" />}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
