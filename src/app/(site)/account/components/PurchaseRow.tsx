import Link from 'next/link';
import { buttonVariants } from '@/components/ui/Button';
import { PURCHASES_COPY } from '@/constants/account';
import { useLang, useT } from '@/hooks/useT';
import { langInfo } from '@/i18n';
import type { MyReport } from '@/types/auth';
import { fmtMoney } from '@/utils/price';

/** One report: its name, market, when it was bought or opened, the price paid, and the way to open it. */
export function PurchaseRow({ report }: { report: MyReport }) {
  const t = useT();
  const locale = langInfo(useLang()).locale;
  const date = (iso: string) => new Date(iso).toLocaleDateString(locale, { dateStyle: 'medium' });
  const price =
    report.paid && report.amount != null && report.currency
      ? fmtMoney(report.amount, report.currency)
      : '';
  const when = report.purchasedAt
    ? t(PURCHASES_COPY.purchasedOn, { date: date(report.purchasedAt) })
    : t(PURCHASES_COPY.openedOn, { date: date(report.lastOpenedAt) });

  return (
    <li className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-lg">
      <div className="min-w-0">
        <p className="truncate text-xl font-semibold text-slate-900">
          {report.projectName ?? t(PURCHASES_COPY.untitled)}
        </p>
        <p className="mt-1 text-base text-slate-700">
          {[report.market, when, price].filter(Boolean).join(' · ')}
        </p>
        <span
          className={`mt-2 inline-block rounded-full border px-3 py-0.5 text-sm font-medium ${report.paid ? 'border-emerald-600 text-emerald-700' : 'border-slate-300 text-slate-600'}`}
        >
          {t(report.paid ? PURCHASES_COPY.paid : PURCHASES_COPY.free)}
        </span>
      </div>
      <Link
        href={`/r/${encodeURIComponent(report.ref)}`}
        className={`${buttonVariants({ variant: 'gold', size: 'lg' })} text-base max-sm:w-full`}
      >
        {t(PURCHASES_COPY.open)}
      </Link>
    </li>
  );
}
