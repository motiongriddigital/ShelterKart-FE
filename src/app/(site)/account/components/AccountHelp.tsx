import { CircleHelp } from 'lucide-react';
import Link from 'next/link';
import { ACCOUNT_COPY } from '@/constants/account';
import { useT } from '@/hooks/useT';

/** The help box under the identity card. */
export function AccountHelp() {
  const t = useT();
  const { help } = ACCOUNT_COPY;
  return (
    <aside className="rounded-2xl border border-slate-200 bg-white p-5 shadow-lg">
      <h2 className="flex items-center gap-2 text-base font-semibold text-slate-900">
        <CircleHelp className="size-5 text-gold" aria-hidden="true" />
        {t(help.title)}
      </h2>
      <p className="mt-2 text-base text-slate-700">
        {t(help.text)}{' '}
        <Link href={help.href} className="font-semibold text-blue-700 underline">
          {t(help.link)}
        </Link>
      </p>
    </aside>
  );
}
