'use client';
import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import { EmptyState } from '@/components/ui/EmptyState';
import { ACCOUNT_PATH, PURCHASES_COPY } from '@/constants/account';
import { useMyPurchases } from '@/hooks/useMyPurchases';
import { useT } from '@/hooks/useT';
import { PurchaseRow } from './PurchaseRow';
import { PurchasesEmpty } from './PurchasesEmpty';

/** The "My purchases" page body: loading, failed, empty, or the list of reports. */
export function PurchasesView() {
  const t = useT();
  const { reports, status, load } = useMyPurchases();

  if (status === 'failed') return <EmptyState kind="error" onAction={load} />;

  return (
    <div className="mx-auto max-w-[1900px] px-4 py-8 md:px-8 md:py-12 xl:px-12">
      <Link
        href={ACCOUNT_PATH}
        className="mb-4 inline-flex items-center gap-2 text-base font-semibold text-blue-700 underline"
      >
        <ArrowLeft className="size-4 rtl:rotate-180" aria-hidden="true" />
        {t(PURCHASES_COPY.back)}
      </Link>
      <div className="border-b border-slate-200 pb-6">
        <h1 className="text-4xl font-semibold text-slate-900">{t(PURCHASES_COPY.title)}</h1>
        <p className="mt-2 max-w-2xl text-lg text-slate-700">{t(PURCHASES_COPY.sub)}</p>
      </div>
      <div className="mt-8">
        {status === 'loading' ? (
          <div role="status" aria-label={t(PURCHASES_COPY.loading)} className="space-y-4">
            {[0, 1, 2].map((i) => (
              <div key={i} className="h-28 animate-pulse rounded-2xl bg-slate-100" />
            ))}
          </div>
        ) : reports.length ? (
          <ul className="space-y-4">
            {reports.map((r) => (
              <PurchaseRow key={r.ref} report={r} />
            ))}
          </ul>
        ) : (
          <PurchasesEmpty />
        )}
      </div>
    </div>
  );
}
