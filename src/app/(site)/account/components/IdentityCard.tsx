import { CalendarDays } from 'lucide-react';
import { useLang, useT } from '@/hooks/useT';
import { ACCOUNT_COPY } from '@/constants/account';
import { langInfo } from '@/i18n';
import type { SessionUser } from '@/types/auth';
import { initials, memberSince } from '@/utils/profile';

/** Avatar, name, e-mail and "member since" for the signed-in reader. */
export function IdentityCard({ user }: { user: SessionUser }) {
  const t = useT();
  const lang = useLang();
  const since = memberSince(user.createdAt, langInfo(lang).locale);
  return (
    <section
      aria-label={user.displayName ?? user.email}
      className="flex items-center gap-4 rounded-2xl border border-slate-200 border-t-2 border-t-gold bg-white p-5 shadow-lg"
    >
      <div className="relative shrink-0">
        <div
          aria-hidden="true"
          className="grid size-16 place-items-center rounded-full border border-gold/60 bg-navy text-xl font-semibold text-gold"
        >
          {initials(user.displayName, user.email)}
        </div>
      </div>
      <div className="min-w-0">
        <p className="truncate text-xl font-semibold text-slate-900">
          {user.displayName ?? user.email}
        </p>
        {user.displayName && <p className="truncate text-base text-slate-700">{user.email}</p>}
        {since && (
          <p className="mt-1 flex items-center gap-1.5 text-base text-slate-600">
            <CalendarDays className="size-4 shrink-0" aria-hidden="true" />
            {t(ACCOUNT_COPY.memberSince, { date: since })}
          </p>
        )}
      </div>
    </section>
  );
}
