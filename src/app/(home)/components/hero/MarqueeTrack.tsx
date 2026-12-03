import type { ReactNode } from 'react';
import { cn } from '@/utils/cn';

type Props = { direction: 'fwd' | 'rev'; children: ReactNode };

/** One slow, endless line. It holds its content twice, so moving half its width loops without a jump; it pauses under the pointer or on focus, and stands still (scrollable) when the reader asked for less motion. */
export function MarqueeTrack({ direction, children }: Props) {
  return (
    <div className="group overflow-hidden motion-reduce:overflow-x-auto">
      <div
        className={cn(
          'flex w-max group-focus-within:[animation-play-state:paused] group-hover:[animation-play-state:paused] motion-reduce:animate-none',
          direction === 'fwd' ? 'animate-marquee-fwd' : 'animate-marquee-rev',
        )}
      >
        <ul className="flex shrink-0 items-center">{children}</ul>
        <ul aria-hidden="true" className="flex shrink-0 items-center motion-reduce:hidden">
          {children}
        </ul>
      </div>
    </div>
  );
}
