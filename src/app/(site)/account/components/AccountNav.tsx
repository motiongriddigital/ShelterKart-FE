import { ChevronRight, ShoppingBag } from 'lucide-react';
import Link from 'next/link';
import { ACCOUNT_COPY, PURCHASES_PATH } from '@/constants/account';
import { useT } from '@/hooks/useT';

/** The account page's tabs: today only "My purchases". */
export function AccountNav() {
  const t = useT();
  return (
    <nav
      aria-label={t(ACCOUNT_COPY.nav.label)}
      className="rounded-2xl border border-slate-200 bg-white p-2 shadow-lg"
    >
      <Link
        href={PURCHASES_PATH}
        className="flex items-center justify-between gap-3 rounded-lg px-3 py-3 text-base font-semibold text-slate-900 hover:bg-slate-100"
      >
        <span className="flex items-center gap-3">
          <ShoppingBag className="size-5 text-gold" aria-hidden="true" />
          {t(ACCOUNT_COPY.nav.purchases)}
        </span>
        <ChevronRight className="size-5 text-slate-500 rtl:rotate-180" aria-hidden="true" />
      </Link>
    </nav>
  );
}
