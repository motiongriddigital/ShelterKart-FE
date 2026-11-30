'use client';
import { useEffect, type ReactNode } from 'react';
import type { LucideIcon } from 'lucide-react';
import { toast } from 'sonner';
import type { AdminQuery } from '@/hooks/useAdminQuery';
import { adminErrorMessage } from '@/services/adminPeople';
import { useConsoleData } from '@/store/consoleData';
import { useGeoData } from '@/store/geoData';
import { PageHeader } from '../PageHeader';
import { btn } from '../kit/Panel';

/** Runs an action that talks to the server and says in a toast what happened: the server's own sentence when it refuses. */
export const report = (p: Promise<unknown>, done: string) =>
  p.then(
    () => void toast.success(done),
    (e: unknown) => void toast.error(adminErrorMessage(e)),
  );

/**
 * Signed in to a real server: loads the people lists once and answers with a loading or an error screen until they are there.
 * In the demo, or once loaded, it returns null and the screen draws itself.
 */
export function useLiveGate(title: string, icon: LucideIcon): ReactNode | null {
  const live = useConsoleData((s) => s.live);
  const status = useConsoleData((s) => s.status);
  const error = useConsoleData((s) => s.error);
  const load = useConsoleData((s) => s.load);

  useEffect(() => {
    if (live && status === 'idle') void load();
  }, [live, status, load]);

  if (!live || status === 'ready') return null;
  return (
    <div>
      <PageHeader title={title} icon={icon} />
      <div className="mx-auto max-w-5xl p-6">
        {status === 'error' ? (
          <div role="alert" className="card-surface p-5">
            <p className="text-sm font-medium">Could not load this from the server.</p>
            <p className="mt-1 text-ui text-muted-foreground">{error}</p>
            <button className={`${btn} mt-3`} onClick={() => void load()}>
              Try again
            </button>
          </div>
        ) : (
          <p role="status" className="text-ui text-muted-foreground">
            Loading from the server…
          </p>
        )}
      </div>
    </div>
  );
}

/**
 * For a screen fed by useAdminQuery: while the first answer is on its way, or when it failed, this is what the body shows.
 * Null once there is data to draw (and always in the demo).
 */
export function QueryNotice({ q }: { q: AdminQuery<unknown> }): ReactNode | null {
  if (!q.live || (q.data !== null && q.status !== 'error')) return null;
  if (q.status === 'error')
    return (
      <div role="alert" className="card-surface p-5">
        <p className="text-sm font-medium">Could not load this from the server.</p>
        <p className="mt-1 text-ui text-muted-foreground">{q.error}</p>
        <button className={`${btn} mt-3`} onClick={q.reload}>
          Try again
        </button>
      </div>
    );
  return (
    <p role="status" className="text-ui text-muted-foreground">
      Loading from the server…
    </p>
  );
}

/** A screen with no sample data: in the demo it says where the numbers come from instead. */
export function LiveOnly({ what }: { what: string }) {
  return (
    <div className="card-surface p-5">
      <p className="text-sm font-medium">This screen reads the live server.</p>
      <p className="mt-1 text-ui text-muted-foreground">
        The demo has no sample {what}. Sign in with the server&apos;s admin login to see the real
        numbers.
      </p>
    </div>
  );
}

/** The frame every console screen uses: the sticky header and a centred body. */
export function Screen({
  title,
  icon,
  actions,
  children,
}: {
  title: string;
  icon: LucideIcon;
  actions?: ReactNode;
  children: ReactNode;
}) {
  return (
    <div>
      <PageHeader title={title} icon={icon}>
        {actions}
      </PageHeader>
      <div className="mx-auto max-w-6xl space-y-4 p-6">{children}</div>
    </div>
  );
}

/** The same for the user map: loads the numbers once and shows a loading or an error screen until they are there. */
export function useGeoGate(title: string, icon: LucideIcon): ReactNode | null {
  const live = useGeoData((s) => s.live);
  const status = useGeoData((s) => s.status);
  const error = useGeoData((s) => s.error);
  const load = useGeoData((s) => s.load);

  useEffect(() => {
    if (live && status === 'idle') void load();
  }, [live, status, load]);

  if (!live || status === 'ready') return null;
  return (
    <div>
      <PageHeader title={title} icon={icon} />
      <div className="mx-auto max-w-5xl p-6">
        {status === 'error' ? (
          <div role="alert" className="card-surface p-5">
            <p className="text-sm font-medium">Could not load this from the server.</p>
            <p className="mt-1 text-ui text-muted-foreground">{error}</p>
            <button className={`${btn} mt-3`} onClick={() => void load()}>
              Try again
            </button>
          </div>
        ) : (
          <p role="status" className="text-ui text-muted-foreground">
            Loading from the server…
          </p>
        )}
      </div>
    </div>
  );
}
