import { Check } from 'lucide-react';

/** The green "verified" pill, in the palette's emerald so it reads on navy. */
export function VerifiedBadge({ label }: { label: string }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-600 bg-emerald-50 px-3 py-1 text-base font-medium text-emerald-700">
      <Check className="size-4" aria-hidden="true" />
      {label}
    </span>
  );
}
