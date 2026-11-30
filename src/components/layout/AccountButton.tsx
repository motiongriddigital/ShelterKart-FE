import { ShoppingBag } from 'lucide-react';
import Link from 'next/link';
import { PURCHASES_PATH } from '@/constants/account';
import { getT } from '@/i18n/server';

/** The header's way to the reader's reports; a signed-out visitor is sent to sign-in first, then back. */
export async function AccountButton() {
  const t = await getT();
  return (
    <Link
      href={PURCHASES_PATH}
      title={t('My purchases')}
      className="hidden size-11 items-center justify-center rounded-md border border-cream/30 text-cream hover:bg-cream/10 sm:flex"
    >
      <ShoppingBag className="size-5" aria-hidden="true" />
      <span className="sr-only">{t('My purchases')}</span>
    </Link>
  );
}
