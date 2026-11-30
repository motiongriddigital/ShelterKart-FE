import { LogOut } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { ACCOUNT_COPY } from '@/constants/account';
import { useT } from '@/hooks/useT';

type Props = { onSignOut: () => void; busy: boolean };

/** The page title and the sign-out button. */
export function AccountHeading({ onSignOut, busy }: Props) {
  const t = useT();
  return (
    <div className="flex flex-wrap items-end justify-between gap-4 border-b border-slate-200 pb-6">
      <div>
        <h1 className="text-4xl font-semibold text-slate-900">{t(ACCOUNT_COPY.title)}</h1>
        <p className="mt-2 max-w-2xl text-lg text-slate-700">{t(ACCOUNT_COPY.sub)}</p>
      </div>
      <Button variant="outline" size="lg" onClick={onSignOut} disabled={busy} className="text-base">
        <LogOut aria-hidden="true" />
        {t(busy ? ACCOUNT_COPY.signingOut : ACCOUNT_COPY.signOut)}
      </Button>
    </div>
  );
}
