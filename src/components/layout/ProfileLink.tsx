import { UserRound } from 'lucide-react';
import Link from 'next/link';
import { ACCOUNT_PATH } from '@/constants/account';
import { getT } from '@/i18n/server';

/** The header's way to the account page; a signed-out visitor is sent to sign-in first, then back. */
export async function ProfileLink() {
  const t = await getT();
  return (
    <Link
      href={ACCOUNT_PATH}
      aria-label={t('My account')}
      title={t('My account')}
      className="flex size-11 items-center justify-center rounded-md border border-cream/30 text-cream hover:bg-cream/10"
    >
      <UserRound className="size-5" aria-hidden="true" />
    </Link>
  );
}
