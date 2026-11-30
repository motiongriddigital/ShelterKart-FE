'use client';
import { EmptyState } from '@/components/ui/EmptyState';
import { useProfile } from '@/hooks/useProfile';
import { useT } from '@/hooks/useT';
import { AccountHeading } from './AccountHeading';
import { AccountHelp } from './AccountHelp';
import { AccountNav } from './AccountNav';
import { EmailCard } from './EmailCard';
import { IdentityCard } from './IdentityCard';
import { ProfileForm } from './ProfileForm';

const SKELETON = 'animate-pulse rounded-2xl bg-slate-100';

/** The account page body: loading, failed, or the profile with its two cards and the side column. */
export function ProfileView() {
  const t = useT();
  const profile = useProfile();
  const { user, status } = profile;

  if (status === 'failed') return <EmptyState kind="error" onAction={profile.load} />;

  return (
    <div className="mx-auto max-w-[1900px] px-4 py-8 md:px-8 md:py-12 xl:px-12">
      <AccountHeading onSignOut={profile.leave} busy={profile.signingOut} />
      {status === 'loading' || !user ? (
        <div
          role="status"
          aria-label={t('Loading your account')}
          className="mt-8 grid gap-8 grid-cols-[minmax(0,1fr)] lg:grid-cols-[22rem_minmax(0,1fr)]"
        >
          <div className={`${SKELETON} h-64`} />
          <div className="space-y-6">
            <div className={`${SKELETON} h-52`} />
            <div className={`${SKELETON} h-96`} />
          </div>
        </div>
      ) : (
        <div className="mt-8 grid items-start gap-8 grid-cols-[minmax(0,1fr)] lg:grid-cols-[22rem_minmax(0,1fr)]">
          <div className="space-y-6">
            <IdentityCard user={user} />
            <AccountNav />
            <AccountHelp />
          </div>
          <div className="space-y-6">
            <EmailCard user={user} />
            <ProfileForm profile={profile} />
          </div>
        </div>
      )}
    </div>
  );
}
