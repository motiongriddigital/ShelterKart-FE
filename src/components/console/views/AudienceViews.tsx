'use client';
import { useState } from 'react';
import { Scale, TrendingUp } from 'lucide-react';
import { BarList } from '@/app/(admin)/admin/components/BarList';
import { Funnel } from '@/app/(admin)/admin/components/Funnel';
import { SegTabs } from '@/app/(admin)/admin/components/SegTabs';
import { TrendChart } from '@/app/(admin)/admin/components/TrendChart';
import { useAdminQuery } from '@/hooks/useAdminQuery';
import type { Analytics, Count, FunnelStep } from '@/types/admin';
import type { ApiFunnel, ApiFunnelPath } from '@/types/adminLive';
import { fmt } from '@/utils/format';
import { Panel, Stat, rowCls, tableWrap, td, th } from '../kit/Panel';
import { LiveOnly, QueryNotice, Screen } from './LiveGate';

type Days = '7' | '30' | '90';
const DAY_TABS: { id: Days; label: string }[] = [
  { id: '7', label: '7 days' },
  { id: '30', label: '30 days' },
  { id: '90', label: '90 days' },
];
type Traffic = Analytics & {
  totals: Analytics['totals'] & { unlock_clicks?: number; signin_walls?: number };
  signin_funnel?: FunnelStep[];
  /** Page views per path. Older servers do not send it. */
  pages?: Count[];
};

const LANGUAGE: Record<string, string> = {
  en: 'English',
  hi: 'Hindi',
  mr: 'Marathi',
  de: 'German',
  es: 'Spanish',
  pl: 'Polish',
  'zh-Hant': 'Chinese (Traditional)',
};
const steps = (p: ApiFunnelPath): FunnelStep[] =>
  p.stages.map((s) => ({ label: s.label, count: s.count, ofPrevious: s.ofPrevious }));

function DaysPicker({ value, onChange }: { value: Days; onChange: (d: Days) => void }) {
  return <SegTabs label="Period" value={value} onChange={onChange} tabs={DAY_TABS} />;
}

function useTraffic(days: Days) {
  return useAdminQuery<Traffic>(`/api/admin/analytics?days=${days}`);
}

/** The website has to post its page views to /api/track; until it does, the traffic screens are nearly empty. */
function NoPageViews({ a }: { a: Traffic }) {
  if (a.totals.page_views > 0) return null;
  return (
    <div className="card-surface p-4 text-ui text-status-warn-text">
      No page views were recorded in this period. The website must send each page view to POST
      /api/track (event page_view); searches and purchases are counted by the server itself.
    </div>
  );
}

function TrafficScreen({
  title,
  days,
  setDays,
  render,
}: {
  title: string;
  days: Days;
  setDays: (d: Days) => void;
  render: (a: Traffic) => React.ReactNode;
}) {
  const q = useTraffic(days);
  return (
    <Screen
      title={title}
      icon={TrendingUp}
      actions={<DaysPicker value={days} onChange={setDays} />}
    >
      {!q.live ? (
        <LiveOnly what="traffic" />
      ) : (
        <>
          <QueryNotice q={q} />
          {q.data && (
            <>
              <NoPageViews a={q.data} />
              {render(q.data)}
            </>
          )}
        </>
      )}
    </Screen>
  );
}

export function TrafficOverview() {
  const [days, setDays] = useState<Days>('30');
  return (
    <TrafficScreen
      title="Website traffic"
      days={days}
      setDays={setDays}
      render={(a) => (
        <>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <Stat label="Visitors" value={fmt(a.totals.visitors)} sub="Counted once a day each" />
            <Stat label="Page views" value={fmt(a.totals.page_views)} />
            <Stat label="Searches" value={fmt(a.totals.searches)} />
            <Stat label="Paid reports" value={fmt(a.totals.purchases)} />
          </div>
          <Panel title="Day by day">
            <TrendChart daily={a.daily} />
          </Panel>
          <div className="grid gap-4 lg:grid-cols-2">
            <Panel title="Where visitors come from" sub="Page views by channel.">
              <BarList items={a.channels} />
            </Panel>
            <Panel title="Countries" sub="Page views by the visitor's country.">
              <BarList items={a.countries} label={(x) => x.key.toUpperCase()} />
            </Panel>
          </div>
        </>
      )}
    />
  );
}

export function PagesView() {
  const [days, setDays] = useState<Days>('30');
  return (
    <TrafficScreen
      title="Pages"
      days={days}
      setDays={setDays}
      render={(a) => (
        <Panel title="Most viewed pages" sub="Page views by path, most first.">
          {a.pages ? (
            <BarList items={a.pages} />
          ) : (
            <p className="text-ui text-muted-foreground">
              This server does not report pages yet. It needs the back end change that adds `pages`
              to GET /api/admin/analytics.
            </p>
          )}
        </Panel>
      )}
    />
  );
}

export function SourcesView() {
  const [days, setDays] = useState<Days>('30');
  return (
    <TrafficScreen
      title="Sources"
      days={days}
      setDays={setDays}
      render={(a) => (
        <div className="grid gap-4 lg:grid-cols-2">
          <Panel
            title="Channels"
            sub="How the visit started: direct, search, social, e-mail, referral."
          >
            <BarList items={a.channels} />
          </Panel>
          <Panel title="Referring sites" sub="The site a visitor came from, when the browser says.">
            <BarList items={a.referrers} />
          </Panel>
          <Panel
            className="lg:col-span-2"
            title="Campaigns"
            sub="From the utm_source and utm_campaign of the link that was followed."
          >
            <BarList items={a.campaigns} />
          </Panel>
        </div>
      )}
    />
  );
}

export function DevicesView() {
  const [days, setDays] = useState<Days>('30');
  return (
    <TrafficScreen
      title="Devices"
      days={days}
      setDays={setDays}
      render={(a) => (
        <Panel title="Devices" sub="Page views by the kind of device.">
          <BarList items={a.devices} label={(x) => x.key || 'unknown'} />
        </Panel>
      )}
    />
  );
}

export function LanguagesView() {
  const [days, setDays] = useState<Days>('30');
  return (
    <TrafficScreen
      title="Languages"
      days={days}
      setDays={setDays}
      render={(a) => (
        <Panel
          title="By language of the page"
          sub="Visitors, searches, unlock clicks and checkouts for each language the site was read in."
          flush
        >
          <div className={tableWrap}>
            <table className="w-full">
              <thead>
                <tr>
                  <th className={th}>Language</th>
                  <th className={`${th} text-right`}>Visitors</th>
                  <th className={`${th} text-right`}>Searches</th>
                  <th className={`${th} text-right`}>Unlock clicks</th>
                  <th className={`${th} text-right`}>Checkouts</th>
                </tr>
              </thead>
              <tbody>
                {(a.languages ?? []).map((l) => (
                  <tr key={l.lang} className={rowCls}>
                    <td className={`${td} font-medium`}>{LANGUAGE[l.lang] ?? l.lang}</td>
                    <td className={`${td} tabular text-right`}>{fmt(l.visitors)}</td>
                    <td className={`${td} tabular text-right`}>{fmt(l.searches)}</td>
                    <td className={`${td} tabular text-right`}>{fmt(l.unlock_clicks)}</td>
                    <td className={`${td} tabular text-right`}>{fmt(l.checkouts)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            {!a.languages?.length && (
              <p className="px-5 pb-5 text-ui text-muted-foreground">Nothing yet in this period.</p>
            )}
          </div>
        </Panel>
      )}
    />
  );
}

function FunnelScreen({
  title,
  render,
}: {
  title: string;
  render: (f: ApiFunnel, a: Traffic, days: Days) => React.ReactNode;
}) {
  const [days, setDays] = useState<Days>('30');
  const funnel = useAdminQuery<ApiFunnel>(`/api/admin/funnel/users?days=${days}`);
  const traffic = useTraffic(days);
  const waiting = [funnel, traffic].find((q) => q.status === 'error' || q.data === null);
  return (
    <Screen title={title} icon={Scale} actions={<DaysPicker value={days} onChange={setDays} />}>
      {!funnel.live ? (
        <LiveOnly what="users" />
      ) : waiting ? (
        <QueryNotice q={waiting} />
      ) : !funnel.data!.stored ? (
        <div className="card-surface p-5 text-ui text-muted-foreground">
          The server runs without a database, so it keeps no accounts. Set DATABASE_URL on the
          server.
        </div>
      ) : (
        render(funnel.data!, traffic.data!, days)
      )}
    </Screen>
  );
}

export function FunnelView() {
  return (
    <FunnelScreen
      title="Preview to paid"
      render={(f) => (
        <>
          <p className="text-ui text-muted-foreground">{f.definition}</p>
          <div className="grid gap-4 lg:grid-cols-2">
            <Panel
              title="Visitors"
              sub="Each step as a share of the one before. A visitor counts once a day."
            >
              <Funnel steps={steps(f.visitors)} />
            </Panel>
            <Panel
              title="New accounts"
              sub="People who signed up in this period, and how far they got."
            >
              <Funnel steps={steps(f.newUsers)} />
            </Panel>
          </div>
        </>
      )}
    />
  );
}

function DropRow({ label, path }: { label: string; path: ApiFunnelPath }) {
  const d = path.largestDrop;
  return (
    <Stat
      label={label}
      value={d ? `${d.percent}%` : '—'}
      sub={d ? `${fmt(d.lost)} lost between "${d.from}" and "${d.to}"` : 'Not enough data yet'}
      tone={d && d.percent >= 70 ? 'warn' : undefined}
    />
  );
}

export function DropOffsView() {
  return (
    <FunnelScreen
      title="Where people leave"
      render={(f, a) => (
        <>
          <div className="grid gap-3 sm:grid-cols-2">
            <DropRow label="Largest drop, visitors" path={f.visitors} />
            <DropRow label="Largest drop, new accounts" path={f.newUsers} />
          </div>
          <div className="grid gap-4 lg:grid-cols-2">
            <Panel title="Every step, visitors" flush>
              <StageTable path={f.visitors} />
            </Panel>
            <Panel title="Every step, new accounts" flush>
              <StageTable path={f.newUsers} />
            </Panel>
          </div>
          {a.signin_funnel && (
            <Panel
              title="The sign-in wall"
              sub="People who met the wall, asked for a code, and signed in."
            >
              <Funnel steps={a.signin_funnel} />
            </Panel>
          )}
        </>
      )}
    />
  );
}

function StageTable({ path }: { path: ApiFunnelPath }) {
  return (
    <div className={tableWrap}>
      <table className="w-full">
        <thead>
          <tr>
            <th className={th}>Step</th>
            <th className={`${th} text-right`}>Count</th>
            <th className={`${th} text-right`}>Of the step before</th>
            <th className={`${th} text-right`}>Lost</th>
          </tr>
        </thead>
        <tbody>
          {path.stages.map((s) => (
            <tr key={s.label} className={rowCls}>
              <td className={td}>
                {s.label}
                <span className="block text-xs text-muted-foreground">{s.unit}</span>
              </td>
              <td className={`${td} tabular text-right`}>{fmt(s.count)}</td>
              <td className={`${td} tabular text-right`}>
                {s.ofPrevious == null ? '—' : `${s.ofPrevious}%`}
              </td>
              <td className={`${td} tabular text-right`}>{s.lost == null ? '—' : fmt(s.lost)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function CohortsView() {
  return (
    <FunnelScreen
      title="Free and paying users"
      render={(f) => {
        const c = f.classes;
        const hours = f.newUsers.medianHoursToFirstPayment;
        return (
          <>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <Stat label="Accounts" value={fmt(c?.users ?? 0)} />
              <Stat
                label="Paying"
                value={fmt(c?.premium ?? 0)}
                sub={c?.premiumShare == null ? undefined : `${c.premiumShare}% of accounts`}
              />
              <Stat label="Free" value={fmt(c?.free ?? 0)} sub="Signed in, never paid" />
              <Stat
                label="Time to first payment"
                value={hours == null || hours < 0 ? '—' : `${Math.round(hours)} h`}
                sub="Median, new accounts in this period"
              />
            </div>
            <div className="grid gap-4 lg:grid-cols-2">
              <Panel title="Active in the last 30 days">
                <BarList
                  items={[
                    { key: 'Paying', count: c?.active30d.premium ?? 0 },
                    { key: 'Free', count: c?.active30d.free ?? 0 },
                  ]}
                />
              </Panel>
              <Panel
                title="Checkouts left unpaid"
                sub="New accounts that started a checkout and stopped."
              >
                <p className="tabular text-2xl font-semibold tracking-tight">
                  {fmt(f.newUsers.abandonedCheckout)}
                </p>
              </Panel>
            </div>
            <p className="text-ui text-muted-foreground">{f.definition}</p>
          </>
        );
      }}
    />
  );
}
