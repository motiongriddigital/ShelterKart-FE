import type { ReactNode } from 'react';

/** The solid navy canvas the first page sits on: flat, with no glow, no corner marks and no artwork. */
export function Plate({ children }: { children: ReactNode }) {
  return (
    <div id="landing" className="overflow-x-clip bg-[#0b111b]">
      <div className="pb-12">{children}</div>
    </div>
  );
}
