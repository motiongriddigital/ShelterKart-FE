'use client';
import { useMemo, useState } from 'react';
import { toast } from 'sonner';
import { Activity, ChevronDown, RefreshCw } from 'lucide-react';
import { SegTabs } from '@/app/(admin)/admin/components/SegTabs';
import {
  ERROR_SERIES,
  SEED_DELIVERY,
  SEED_ERRORS,
  SEED_FAILED_JOBS,
  SEED_REGISTERS,
  type DeliveryChannel,
  type ErrorEntry,
  type FailedJob,
  type Level,
} from '@/constants/adminSeedHealth';
import { useAdminQuery } from '@/hooks/useAdminQuery';
import { adminErrorMessage, authed } from '@/services/adminPeople';
import type {
  ApiDelivery,
  ApiErrorEntry,
  ApiErrorSummary,
  ApiErrors,
  ApiFailedJob,
  ApiFailedJobs,
  ApiRegisterHistory,
  ApiSourceHealth,
} from '@/types/adminLive';
import { cn } from '@/utils/cn';
import { PageHeader } from '../PageHeader';
import { StackedBars } from '../kit/StackedBars';
import { Badge, Panel, Stat, ago, btn, input, rowCls, tableWrap, td, th, when } from '../kit/Panel';
import { Button } from '@/components/ui/Button';
import { Input } from '../ui/input';
import { QueryNotice } from './LiveGate';

const LEVEL_TONE = { error: 'bad', warn: 'warn', info: 'mute' } as const;
const STATE_TONE: Record<string, 'good' | 'warn' | 'bad' | 'mute'> = {
  healthy: 'good',
  degraded: 'warn',
  down: 'bad',
  unconfirmed: 'warn',
  skipped: 'mute',
};
const REFRESH_MS = 60_000;

/** One register row, the same for the demo and a real server. */
type RegisterRow = {
  code: string;
  label: string;
  state: string;
  note: string;
  failures: number;
  lastOkAt: string | null;
  checkedAt: string | null;
  /** Demo: slowest 5% of answers in ms. Live: share of healthy checks over 30 days. */
  p95ms?: number;
  uptime?: number | null;
};

const clockOf = (live: boolean) => (live ? Date.now() : undefined);
const hourLabel = (iso: string) =>
  new Date(iso).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });

function liveRegisters(h: ApiSourceHealth, history: ApiRegisterHistory | null): RegisterRow[] {
  const uptime = new Map(history?.registers.map((r) => [r.market, r.uptime]) ?? []);
  return h.markets.map((m) => ({
    code: m.market,
    label: m.label,
    state: m.state,
    note: m.reason || m.detail || (m.checkedAt ? 'Answers normally.' : 'Not checked yet.'),
    failures: m.consecutiveFailures,
    lastOkAt: m.lastOkAt,
    checkedAt: m.checkedAt,
    uptime: uptime.get(m.market) ?? null,
  }));
}

const liveError = (e: ApiErrorEntry): ErrorEntry => ({
  id: String(e.id),
  level: e.level,
  source: e.source,
  message: e.message,
  detail: e.detail ?? '',
  count: e.count,
  firstAt: e.firstAt,
  lastAt: e.lastAt,
});

type JobRow = FailedJob & { retryable: boolean; attemptsKnown: boolean };
const liveJob = (j: ApiFailedJob): JobRow => ({
  id: j.id,
  kind:
    j.kind === 'report'
      ? 'Paid report'
      : `Delivery by ${j.channel === 'whatsapp' ? 'WhatsApp' : 'e-mail'}`,
  ref: j.ref,
  reason: j.reason || 'No reason was recorded.',
  attempts: j.attempts ?? 0,
  attemptsKnown: j.attempts != null,
  failedAt: j.failedAt ?? '',
  retryable: j.retryable,
});

/** The delivery log keeps the last 50 attempts, so on a real server the numbers are about those. */
function liveDelivery(d: ApiDelivery): (DeliveryChannel & { configured: boolean })[] {
  const newest = [...d.recent].sort((a, b) => b.at.localeCompare(a.at));
  const of = (channel: 'email' | 'whatsapp') => newest.filter((r) => r.channel === channel);
  const channel = (
    name: string,
    provider: string,
    configured: boolean,
    rows: ApiDelivery['recent'],
  ) => ({
    channel: name,
    provider,
    configured,
    sent: rows.filter((r) => r.ok).length,
    failed: rows.filter((r) => !r.ok).length,
    avgSeconds: 0,
    last: rows.slice(0, 8).map((r) => ({
      at: r.at,
      to: r.to ?? '—',
      ok: r.ok,
      note: r.ok
        ? `Report ${r.ref}${r.attempt > 1 ? `, attempt ${r.attempt}` : ''}`
        : (r.error ?? 'Not sent'),
    })),
  });
  return [
    channel(
      'E-mail',
      d.email ? d.email[0].toUpperCase() + d.email.slice(1) : 'No provider set',
      !!d.email,
      of('email'),
    ),
    channel('WhatsApp', d.whatsapp ? 'Meta Cloud API' : 'Not set up', d.whatsapp, of('whatsapp')),
  ];
}

function Shell({
  title,
  children,
  actions,
}: {
  title: string;
  children: React.ReactNode;
  actions?: React.ReactNode;
}) {
  return (
    <div>
      <PageHeader title={title} icon={Activity}>
        {actions}
      </PageHeader>
      <div className="mx-auto max-w-6xl space-y-4 p-6">{children}</div>
    </div>
  );
}

export function HealthOverview() {
  const summary = useAdminQuery<ApiErrorSummary>('/api/admin/errors/summary', {
    refreshMs: REFRESH_MS,
  });
  const health = useAdminQuery<ApiSourceHealth>('/api/admin/source-health', {
    refreshMs: REFRESH_MS,
  });
  const jobs = useAdminQuery<ApiFailedJobs>('/api/admin/jobs/failed', { refreshMs: REFRESH_MS });
  const delivery = useAdminQuery<ApiDelivery>('/api/admin/delivery', { refreshMs: REFRESH_MS });
  const recent = useAdminQuery<ApiErrors>('/api/admin/errors?limit=20', {
    refreshMs: REFRESH_MS,
  });
  const live = summary.live;
  const clock = clockOf(live);
  const waiting = [summary, health, jobs, delivery, recent].find(
    (q) => q.status === 'error' || q.data === null,
  );

  if (live && waiting)
    return (
      <Shell title="Health and errors">
        <QueryNotice q={waiting} />
      </Shell>
    );

  const series = live
    ? summary.data!.series.map((r) => ({ label: hourLabel(r.hour), a: r.errors, b: r.warnings }))
    : ERROR_SERIES.map((r) => ({ label: r.hour, a: r.errors, b: r.warnings }));
  const total24 = series.reduce((s, r) => s + r.a, 0);
  const warn24 = series.reduce((s, r) => s + r.b, 0);
  const registers: RegisterRow[] = live ? liveRegisters(health.data!, null) : SEED_REGISTERS;
  const watched = registers.filter((r) => r.state !== 'skipped');
  const healthy = watched.filter((r) => r.state === 'healthy').length;
  const failedJobs = live ? jobs.data!.total : SEED_FAILED_JOBS.length;
  const email = live ? liveDelivery(delivery.data!)[0] : SEED_DELIVERY[0];
  const tried = email.sent + email.failed;
  const rate = tried ? (100 * email.sent) / tried : null;
  const incidents = (live ? recent.data!.errors.map(liveError) : [...SEED_ERRORS])
    .filter((e) => e.level !== 'info')
    .sort((a, b) => b.lastAt.localeCompare(a.lastAt))
    .slice(0, 4);

  return (
    <Shell title="Health and errors">
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Stat
          label="Registers healthy"
          value={`${healthy} of ${watched.length}`}
          sub={`${watched.filter((r) => r.state === 'down').length} down, ${watched.filter((r) => r.state === 'degraded').length} slow`}
          tone={
            watched.some((r) => r.state === 'down')
              ? 'bad'
              : healthy && healthy === watched.length
                ? 'good'
                : undefined
          }
        />
        <Stat
          label="Errors, last 24 hours"
          value={total24}
          sub={`${warn24} warnings`}
          tone={total24 > 30 ? 'warn' : undefined}
        />
        <Stat
          label="Failed jobs"
          value={failedJobs}
          sub="Waiting for a person"
          tone={failedJobs ? 'warn' : 'good'}
        />
        <Stat
          label={live ? 'E-mail delivered, last attempts' : 'E-mail delivered'}
          value={rate == null ? '—' : `${rate.toFixed(1)}%`}
          sub={tried ? `${email.sent} sent, ${email.failed} failed` : 'Nothing sent yet'}
          tone={rate == null ? undefined : rate < 97 ? 'warn' : 'good'}
        />
      </div>
      <div className="grid gap-4 lg:grid-cols-3">
        <Panel
          className="lg:col-span-2"
          title="Errors and warnings by hour"
          sub="The last 24 hours. Hover a bar for its hour."
        >
          <StackedBars rows={series} aLabel="Errors" bLabel="Warnings" height={210} />
        </Panel>
        <Panel title="Recent incidents" sub="Errors and warnings, newest first." flush>
          <ul>
            {incidents.map((e) => (
              <li key={e.id} className="border-t border-border px-5 py-3 text-ui">
                <div className="flex items-center gap-2">
                  <Badge tone={LEVEL_TONE[e.level]}>{e.level}</Badge>
                  <span className="fact truncate text-xs text-muted-foreground">{e.source}</span>
                  <span className="tabular ml-auto text-xs text-muted-foreground">
                    {ago(e.lastAt, clock)}
                  </span>
                </div>
                <p className="mt-1">{e.message}</p>
              </li>
            ))}
          </ul>
          {!incidents.length && (
            <p className="px-5 pb-5 text-ui text-muted-foreground">No errors or warnings.</p>
          )}
        </Panel>
      </div>
    </Shell>
  );
}

export function RegistersView() {
  const health = useAdminQuery<ApiSourceHealth>('/api/admin/source-health');
  const history = useAdminQuery<ApiRegisterHistory>('/api/admin/health/registers/history?days=30');
  const live = health.live;
  const clock = clockOf(live);
  const [demoRows, setDemoRows] = useState<RegisterRow[]>(SEED_REGISTERS);
  const [busy, setBusy] = useState(false);
  const rows = live && health.data ? liveRegisters(health.data, history.data) : demoRows;

  const check = () => {
    setBusy(true);
    if (live) {
      authed('/api/admin/source-health/run', { method: 'POST' }).then(
        () => {
          setBusy(false);
          health.reload();
          history.reload();
          toast.success('Checked every register that has a connector');
        },
        (e: unknown) => {
          setBusy(false);
          toast.error(adminErrorMessage(e));
        },
      );
      return;
    }
    setTimeout(() => {
      setDemoRows((r) =>
        r.map((x) =>
          x.state === 'skipped'
            ? x
            : { ...x, checkedAt: new Date(Date.UTC(2026, 10, 4, 12, 0, 0)).toISOString() },
        ),
      );
      setBusy(false);
      toast.success('Checked every register that has a connector');
    }, 900);
  };
  return (
    <Shell
      title="Official registers"
      actions={
        <Button variant="plain" className={btn} onClick={check} disabled={busy}>
          <RefreshCw className={cn('size-4', busy && 'animate-spin')} strokeWidth={1.75} />
          {busy ? 'Checking' : 'Check now'}
        </Button>
      }
    >
      <QueryNotice q={health} />
      {(!live || health.data) && (
        <Panel
          title="Register health"
          sub="Checked every night, and whenever you press Check now. A register that is down is switched to research-only."
          flush
        >
          <div className={tableWrap}>
            <table className="w-full">
              <thead>
                <tr>
                  <th className={th}>Market</th>
                  <th className={th}>State</th>
                  <th className={th}>What we see</th>
                  <th className={`${th} text-right`}>{live ? 'Healthy, 30 days' : 'Slowest 5%'}</th>
                  <th className={th}>Last answered</th>
                  <th className={th}>Checked</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={r.code} className={rowCls}>
                    <td className={`${td} font-medium`}>{r.label}</td>
                    <td className={td}>
                      <Badge tone={STATE_TONE[r.state] ?? 'mute'}>
                        {r.state.replace('_', ' ')}
                      </Badge>
                    </td>
                    <td className={`${td} max-w-xs text-muted-foreground`}>
                      {r.note}
                      {r.failures > 1 && ` ${r.failures} failures in a row.`}
                    </td>
                    <td className={`${td} tabular text-right`}>
                      {live
                        ? r.uptime == null
                          ? '—'
                          : `${(r.uptime * 100).toFixed(1)}%`
                        : r.p95ms
                          ? `${(r.p95ms / 1000).toFixed(1)} s`
                          : '—'}
                    </td>
                    <td className={`${td} tabular whitespace-nowrap`}>
                      {r.lastOkAt ? ago(r.lastOkAt, clock) : 'never'}
                    </td>
                    <td className={`${td} tabular whitespace-nowrap`}>
                      {r.checkedAt ? ago(r.checkedAt, clock) : 'never'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Panel>
      )}
    </Shell>
  );
}

export function ErrorLogView() {
  const [level, setLevel] = useState<'all' | Level>('all');
  const [q, setQ] = useState('');
  const [open, setOpen] = useState<string | null>(null);
  const term = q.trim().slice(0, 80);
  const params = new URLSearchParams({ limit: '200' });
  if (level !== 'all') params.set('level', level);
  if (term) params.set('q', term);
  const errors = useAdminQuery<ApiErrors>(`/api/admin/errors?${params}`, {
    refreshMs: REFRESH_MS,
  });
  const live = errors.live;
  const clock = clockOf(live);
  const rows = useMemo(() => {
    if (live) return (errors.data?.errors ?? []).map(liveError);
    const t = term.toLowerCase();
    return SEED_ERRORS.filter(
      (e: ErrorEntry) =>
        (level === 'all' || e.level === level) &&
        (!t || `${e.source} ${e.message} ${e.detail}`.toLowerCase().includes(t)),
    ).sort((a, b) => b.lastAt.localeCompare(a.lastAt));
  }, [live, errors.data, level, term]);
  return (
    <Shell title="Error log">
      <QueryNotice q={errors} />
      <Panel
        title="Everything that went wrong"
        sub="Grouped by message. Open a row for the detail. Personal data is never written here."
        actions={
          <div className="flex items-center gap-2">
            <div className="w-52">
              <Input
                variant="plain"
                className={input}
                placeholder="Search the log"
                aria-label="Search the log"
                value={q}
                onChange={(e) => setQ(e.target.value)}
              />
            </div>
            <SegTabs
              label="Level"
              value={level}
              onChange={setLevel}
              tabs={[
                { id: 'all', label: 'All' },
                { id: 'error', label: 'Errors' },
                { id: 'warn', label: 'Warnings' },
                { id: 'info', label: 'Info' },
              ]}
            />
          </div>
        }
        flush
      >
        <div className={tableWrap}>
          <table className="w-full">
            <thead>
              <tr>
                <th className={th} />
                <th className={th}>Level</th>
                <th className={th}>Source</th>
                <th className={th}>Message</th>
                <th className={`${th} text-right`}>Times</th>
                <th className={th}>Last seen</th>
              </tr>
            </thead>
            <tbody>
              {rows.flatMap((e) => [
                <tr
                  key={e.id}
                  className={cn(rowCls, 'cursor-pointer')}
                  onClick={() => setOpen(open === e.id ? null : e.id)}
                >
                  <td className={`${td} w-8`}>
                    <ChevronDown
                      className={cn(
                        'size-4 text-muted-foreground transition-transform',
                        open === e.id && 'rotate-180',
                      )}
                      strokeWidth={1.75}
                    />
                  </td>
                  <td className={td}>
                    <Badge tone={LEVEL_TONE[e.level]}>{e.level}</Badge>
                  </td>
                  <td className={`${td} fact text-xs`}>{e.source}</td>
                  <td className={td}>{e.message}</td>
                  <td className={`${td} tabular text-right`}>{e.count}</td>
                  <td className={`${td} tabular whitespace-nowrap`}>{ago(e.lastAt, clock)}</td>
                </tr>,
                open === e.id && (
                  <tr key={`${e.id}-d`} className="bg-muted/40">
                    <td />
                    <td colSpan={5} className="px-3 pb-3 pt-1 text-ui">
                      <p className="text-muted-foreground">{e.detail || 'No detail recorded.'}</p>
                      <p className="tabular mt-1 text-xs text-muted-foreground">
                        First seen {when(e.firstAt)}, last seen {when(e.lastAt)}.
                      </p>
                    </td>
                  </tr>
                ),
              ])}
            </tbody>
          </table>
          {!rows.length && (!live || errors.status === 'ready') && (
            <p className="px-5 pb-5 text-ui text-muted-foreground">Nothing matches.</p>
          )}
        </div>
      </Panel>
    </Shell>
  );
}

export function FailedJobsView() {
  const failed = useAdminQuery<ApiFailedJobs>('/api/admin/jobs/failed', {
    refreshMs: REFRESH_MS,
  });
  const live = failed.live;
  const clock = clockOf(live);
  const [demoJobs, setDemoJobs] = useState<JobRow[]>(() =>
    SEED_FAILED_JOBS.map((j) => ({ ...j, retryable: true, attemptsKnown: true })),
  );
  const [busy, setBusy] = useState<string | null>(null);
  const jobs = live ? (failed.data?.jobs ?? []).map(liveJob) : demoJobs;

  const retry = (j: JobRow) => {
    if (!live) {
      setDemoJobs((x) => x.filter((y) => y.id !== j.id));
      toast.success(`${j.kind} queued again`);
      return;
    }
    setBusy(j.id);
    authed<{ message?: string }>(`/api/admin/jobs/${encodeURIComponent(j.id)}/retry`, {
      method: 'POST',
    }).then(
      (r) => {
        setBusy(null);
        toast.success(r?.message ?? `${j.kind} started again`);
        failed.reload();
      },
      (e: unknown) => {
        setBusy(null);
        toast.error(adminErrorMessage(e));
      },
    );
  };

  return (
    <Shell title="Failed jobs">
      <QueryNotice q={failed} />
      {(!live || failed.data) && (
        <Panel
          title="Waiting for a person"
          sub="A paid report that fails is never lost: what was found is saved. Retry runs it again from the saved state."
          flush
        >
          <div className={tableWrap}>
            <table className="w-full">
              <thead>
                <tr>
                  <th className={th}>Job</th>
                  <th className={th}>Reference</th>
                  <th className={th}>Why it failed</th>
                  <th className={`${th} text-right`}>Attempts</th>
                  <th className={th}>Failed</th>
                  <th className={th} />
                </tr>
              </thead>
              <tbody>
                {jobs.map((j) => (
                  <tr key={j.id} className={rowCls}>
                    <td className={`${td} font-medium`}>{j.kind}</td>
                    <td className={`${td} fact text-xs`}>{j.ref}</td>
                    <td className={`${td} max-w-sm text-muted-foreground`}>{j.reason}</td>
                    <td className={`${td} tabular text-right`}>
                      {j.attemptsKnown ? j.attempts : '—'}
                    </td>
                    <td className={`${td} tabular whitespace-nowrap`}>
                      {j.failedAt ? ago(j.failedAt, clock) : '—'}
                    </td>
                    <td className={`${td} whitespace-nowrap text-right`}>
                      {j.retryable && (
                        <Button
                          variant="plain"
                          className={btn}
                          disabled={busy === j.id}
                          onClick={() => retry(j)}
                        >
                          {busy === j.id ? 'Starting' : 'Retry'}
                        </Button>
                      )}
                      {!live && (
                        <>
                          {' '}
                          <Button
                            variant="plain"
                            className={btn}
                            onClick={() => {
                              setDemoJobs((x) => x.filter((y) => y.id !== j.id));
                              toast('Dismissed');
                            }}
                          >
                            Dismiss
                          </Button>
                        </>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {!jobs.length && (
              <p className="px-5 pb-5 text-ui text-muted-foreground">
                No failed jobs. Everything that was started has finished.
              </p>
            )}
          </div>
        </Panel>
      )}
    </Shell>
  );
}

export function DeliveryView() {
  const delivery = useAdminQuery<ApiDelivery>('/api/admin/delivery', { refreshMs: REFRESH_MS });
  const live = delivery.live;
  const clock = clockOf(live);
  const channels = live
    ? delivery.data
      ? liveDelivery(delivery.data)
      : []
    : SEED_DELIVERY.map((c) => ({ ...c, configured: c.sent > 0 }));
  return (
    <Shell title="E-mail and WhatsApp">
      <QueryNotice q={delivery} />
      <div className="grid gap-4 lg:grid-cols-2">
        {channels.map((c) => {
          const off = !c.configured;
          return (
            <Panel
              key={c.channel}
              title={c.channel}
              sub={c.provider}
              actions={<Badge tone={off ? 'mute' : 'good'}>{off ? 'Not set up' : 'Sending'}</Badge>}
            >
              {off ? (
                <p className="text-ui text-muted-foreground">
                  {c.channel === 'WhatsApp'
                    ? 'WhatsApp needs an approved template and keys from the client. Reports go by e-mail until then.'
                    : 'No mail provider is set on the server, so sign-in codes and reports cannot be e-mailed. See docs/mail-setup.md in the back end.'}
                </p>
              ) : (
                <>
                  <div className={cn('grid gap-3', live ? 'grid-cols-2' : 'grid-cols-3')}>
                    <Stat label={live ? 'Sent, last attempts' : 'Sent'} value={c.sent} />
                    <Stat label="Failed" value={c.failed} tone={c.failed ? 'warn' : 'good'} />
                    {!live && <Stat label="Average time" value={`${c.avgSeconds} s`} />}
                  </div>
                  <ul className="mt-4 divide-y divide-border text-ui">
                    {c.last.map((l, i) => (
                      <li key={i} className="flex items-center gap-3 py-2">
                        <Badge tone={l.ok ? 'good' : 'warn'}>
                          {l.ok ? 'sent' : live ? 'failed' : 'retried'}
                        </Badge>
                        <span className="fact text-xs">{l.to}</span>
                        <span className="min-w-0 flex-1 truncate text-muted-foreground">
                          {l.note}
                        </span>
                        <span className="tabular text-xs text-muted-foreground">
                          {ago(l.at, clock)}
                        </span>
                      </li>
                    ))}
                  </ul>
                  {!c.last.length && (
                    <p className="mt-4 text-ui text-muted-foreground">
                      Nothing sent since the server started.
                    </p>
                  )}
                </>
              )}
            </Panel>
          );
        })}
      </div>
    </Shell>
  );
}
