import { CircleAlert, Lock } from 'lucide-react';
import { ACCOUNT_COPY } from '@/constants/account';
import { useT } from '@/hooks/useT';
import type { SessionUser } from '@/types/auth';
import { AccountCard } from './AccountCard';
import { VerifiedBadge } from './VerifiedBadge';

/** The sign-in address. It is read-only: it cannot be changed from here. */
export function EmailCard({ user }: { user: SessionUser }) {
  const t = useT();
  const { email, verified } = ACCOUNT_COPY;
  return (
    <AccountCard
      title={t(email.title)}
      sub={t(email.sub)}
      badge={user.emailVerified ? <VerifiedBadge label={t(verified)} /> : undefined}
    >
      <div className="px-5 py-6 md:px-8">
        <p id="account-email-label" className="mb-1.5 text-base font-semibold text-slate-900">
          {t(email.label)}
        </p>
        <div
          aria-labelledby="account-email-label"
          role="textbox"
          aria-readonly="true"
          className="flex items-center gap-3 rounded-md border border-slate-300 bg-slate-50 px-3 py-3 text-base text-slate-700"
        >
          <Lock className="size-5 shrink-0 text-gold" aria-hidden="true" />
          <span className="min-w-0 flex-1 truncate">{user.email}</span>
        </div>
        <p className="mt-2 flex items-start gap-2 text-base text-slate-600">
          <CircleAlert className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          {t(email.note)}
        </p>
      </div>
    </AccountCard>
  );
}
