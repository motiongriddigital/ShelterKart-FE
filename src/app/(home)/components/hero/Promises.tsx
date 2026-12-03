import { FileSearch, FileText, ShieldCheck, type LucideIcon } from 'lucide-react';
import { EVIDENCE_NODES } from '@/constants/home';
import { getT } from '@/i18n/server';
import type { EvidenceNode } from '@/types/home';

const ICONS: Record<EvidenceNode['icon'], LucideIcon> = {
  source: FileSearch,
  shield: ShieldCheck,
  open: FileText,
};

/** The three commitments as plain cards in a row. */
export async function Promises() {
  const t = await getT();
  return (
    <ul className="mx-auto mt-8 grid max-w-[1120px] gap-3 px-4 sm:grid-cols-3 md:px-8">
      {EVIDENCE_NODES.map((n) => {
        const Icon = ICONS[n.icon];
        return (
          <li
            key={n.label}
            className="flex min-h-11 items-center gap-3 rounded-md border border-[#2a3548] bg-[#131c2b] px-4 py-3 text-base text-[#f8fafc]"
          >
            <Icon className="size-5 shrink-0 text-[#d4a853]" aria-hidden="true" />
            {t(n.label)}
          </li>
        );
      })}
    </ul>
  );
}
