'use client';
import { useState } from 'react';
import { Bot } from 'lucide-react';
import { SegTabs } from '@/app/(admin)/admin/components/SegTabs';
import { useAdminQuery } from '@/hooks/useAdminQuery';
import type { Engines } from '@/types/admin';
import type { ApiCosts, ApiEngineCosts, ApiEngineHistory } from '@/types/adminLive';
import { fmt, money } from '@/utils/format';
import { Bars } from '../kit/Bars';
import { Badge, Panel, Stat, rowCls, tableWrap, td, th, when } from '../kit/Panel';
import { LiveOnly, QueryNotice, Screen } from './LiveGate';

type Days = '7' | '30' | '90';
const DAY_TABS: { id: Days; label: string }[] = [
  { id: '7', label: '7 days' },
  { id: '30', label: '30 days' },
  { id: '90', label: '90 days' },
];
type EnginesLive = Engines & {
  roles: Record<
    string,
    Engines['roles'][string] & { op?: string; routing?: string; gated?: boolean }
  >;
  engines: Record<string, Engines['engines'][string] & { data?: string; priceVerified?: boolean }>;
};

const usd = (v: number | null | undefined, digits = 2) =>
  v == null ? '—' : `$${v.toLocaleString('en-US', { maximumFractionDigits: digits })}`;
const tokens = (n: number) =>
  n >= 1e6 ? `${(n / 1e6).toFixed(1)}M` : n >= 1e3 ? `${Math.round(n / 1e3)}k` : String(n);
const dayLabel = (d: string) =>
  new Date(`${d}T00:00:00Z`).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });

function DaysPicker({ value, onChange }: { value: Days; onChange: (d: Days) => void }) {
  return <SegTabs label="Period" value={value} onChange={onChange} tabs={DAY_TABS} />;
}

/** Cost per day, summed over engines and roles. */
function dailyCost(rows: ApiEngineHistory['rows']) {
  const by = new Map<string, number>();
  for (const r of rows) by.set(r.day, (by.get(r.day) ?? 0) + r.costUsd);
  return [...by.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([day, v]) => ({ label: dayLabel(day), value: Math.round(v * 100) / 100 }));
}

export function EngineOverview() {
  const [days, setDays] = useState<Days>('7');
  const history = useAdminQuery<ApiEngineHistory>(`/api/admin/engines/history?days=${days}`);
  const costs = useAdminQuery<ApiCosts>('/api/admin/costs', { refreshMs: 60_000 });
  const waiting = [history, costs].find((q) => q.status === 'error' || q.data === null);
  const t = history.data?.totals;
  const failRate = t && t.calls ? t.failures / t.calls : null;
  const limits = costs.data?.limits;

  return (
    <Screen title="AI engine" icon={Bot} actions={<DaysPicker value={days} onChange={setDays} />}>
      {!history.live ? (
        <LiveOnly what="AI usage" />
      ) : waiting ? (
        <QueryNotice q={waiting} />
      ) : (
        <>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <Stat label="AI calls" value={fmt(t!.calls)} sub={`${fmt(t!.searches)} web searches`} />
            <Stat
              label="Failed calls"
              value={fmt(t!.failures)}
              sub={
                failRate == null
                  ? 'No calls yet'
                  : `${(failRate * 100).toFixed(1)}%, ${fmt(t!.rescues)} rescued`
              }
              tone={failRate != null && failRate > 0.2 ? 'warn' : undefined}
            />
            <Stat
              label="Cost"
              value={usd(t!.costUsd)}
              sub={`${tokens(t!.tokensIn)} tokens in, ${tokens(t!.tokensOut)} out`}
            />
            <Stat
              label="Spent today"
              value={usd(costs.data!.today.usd)}
              sub={
                limits!.paused
                  ? 'Paused: the daily ceiling was reached'
                  : limits!.maxUsd
                    ? `Ceiling ${usd(limits!.maxUsd)} a day`
                    : 'No daily ceiling set'
              }
              tone={limits!.paused ? 'bad' : limits!.maxUsd ? undefined : 'warn'}
            />
          </div>
          <Panel
            title="Cost per day"
            sub="All engines and roles, in US dollars. Hover a bar for its day."
          >
            <Bars name="US dollars" format={(v) => usd(v)} rows={dailyCost(history.data!.rows)} />
          </Panel>
          <Panel title="By engine" flush>
            <div className={tableWrap}>
              <table className="w-full">
                <thead>
                  <tr>
                    <th className={th}>Engine</th>
                    <th className={`${th} text-right`}>Calls</th>
                    <th className={`${th} text-right`}>Failed</th>
                    <th className={`${th} text-right`}>Taken over</th>
                    <th className={`${th} text-right`}>Tokens in / out</th>
                    <th className={`${th} text-right`}>Cost</th>
                  </tr>
                </thead>
                <tbody>
                  {history.data!.byEngine.map((e) => (
                    <tr key={e.engine} className={rowCls}>
                      <td className={`${td} font-medium capitalize`}>{e.engine}</td>
                      <td className={`${td} tabular text-right`}>{fmt(e.calls)}</td>
                      <td className={`${td} tabular text-right`}>{fmt(e.failures)}</td>
                      <td className={`${td} tabular text-right`}>{fmt(e.rescues)}</td>
                      <td className={`${td} tabular text-right`}>
                        {tokens(e.tokensIn)} / {tokens(e.tokensOut)}
                      </td>
                      <td className={`${td} tabular text-right`}>{usd(e.costUsd)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {!history.data!.byEngine.length && (
                <p className="px-5 pb-5 text-ui text-muted-foreground">
                  No AI calls in this period.
                </p>
              )}
            </div>
          </Panel>
        </>
      )}
    </Screen>
  );
}

function useEngines() {
  return useAdminQuery<EnginesLive>('/api/admin/engines');
}

export function EnginesView() {
  const q = useEngines();
  return (
    <Screen title="Engines" icon={Bot}>
      {!q.live ? (
        <LiveOnly what="engines" />
      ) : (
        <>
          <QueryNotice q={q} />
          {q.data && (
            <Panel
              title="Every engine the server knows"
              sub={`An engine is used only when its API key is set. Prices checked ${q.data.pricesChecked ?? 'never'}.`}
              flush
            >
              <div className={tableWrap}>
                <table className="w-full">
                  <thead>
                    <tr>
                      <th className={th}>Engine</th>
                      <th className={th}>State</th>
                      <th className={th}>Where it runs</th>
                      <th className={th}>What happens to the data</th>
                      <th className={th}>Price</th>
                    </tr>
                  </thead>
                  <tbody>
                    {Object.entries(q.data.engines).map(([id, e]) => (
                      <tr key={id} className={rowCls}>
                        <td className={`${td} font-medium`}>{e.label}</td>
                        <td className={td}>
                          <Badge tone={e.configured ? 'good' : 'mute'}>
                            {e.configured ? 'key set' : 'no key'}
                          </Badge>
                        </td>
                        <td className={td}>{e.jurisdiction ?? '—'}</td>
                        <td className={`${td} max-w-sm text-muted-foreground`}>{e.data ?? '—'}</td>
                        <td className={td}>
                          <Badge tone={e.priceVerified ? 'good' : 'warn'}>
                            {e.priceVerified ? 'verified' : 'not verified'}
                          </Badge>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Panel>
          )}
        </>
      )}
    </Screen>
  );
}

export function AgentsView() {
  const q = useEngines();
  return (
    <Screen title="Agents and routing" icon={Bot}>
      {!q.live ? (
        <LiveOnly what="routing" />
      ) : (
        <>
          <QueryNotice q={q} />
          {q.data &&
            Object.entries(q.data.roles).map(([role, r]) => (
              <Panel
                key={role}
                title={role[0].toUpperCase() + role.slice(1)}
                sub={`Routing: ${r.routing ?? 'cost'}${r.gated ? ', only engines that passed the quality check' : ''}.`}
                flush
              >
                <div className={tableWrap}>
                  <table className="w-full">
                    <tbody>
                      {(r.candidates ?? []).map((c, i) => (
                        <tr key={`c${c.engine}`} className={rowCls}>
                          <td className={`${td} w-10 tabular text-muted-foreground`}>{i + 1}</td>
                          <td className={`${td} font-medium capitalize`}>{c.engine}</td>
                          <td className={`${td} fact text-xs`}>{c.model}</td>
                          <td className={`${td} tabular text-right`}>
                            {c.estUsd == null ? '—' : `about ${usd(c.estUsd, 4)} a call`}
                          </td>
                        </tr>
                      ))}
                      {(r.excluded ?? []).map((x) => (
                        <tr key={`x${x.engine}`} className={rowCls}>
                          <td className={`${td} w-10`} />
                          <td className={`${td} capitalize text-muted-foreground`}>{x.engine}</td>
                          <td colSpan={2} className={`${td} text-muted-foreground`}>
                            Not used: {x.reason}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  {!r.candidates?.length && (
                    <p className="px-5 pb-4 pt-2 text-ui text-status-warn-text">
                      No engine can do this job: set an API key.
                    </p>
                  )}
                </div>
              </Panel>
            ))}
        </>
      )}
    </Screen>
  );
}

export function EngineCostsView() {
  const [days, setDays] = useState<Days>('30');
  const q = useAdminQuery<ApiEngineCosts>(`/api/admin/engines/costs?days=${days}`);
  const t = q.data?.totals;
  return (
    <Screen title="Costs" icon={Bot} actions={<DaysPicker value={days} onChange={setDays} />}>
      {!q.live ? (
        <LiveOnly what="report costs" />
      ) : (
        <>
          <QueryNotice q={q} />
          {q.data && (
            <>
              <div className="grid gap-3 sm:grid-cols-3">
                <Stat label="Paid reports" value={fmt(t!.reports)} />
                <Stat
                  label="AI cost"
                  value={usd(t!.costUsd)}
                  sub={`About ${usd(t!.avgCostUsd)} each`}
                />
                <Stat
                  label="Cost against price"
                  value={t!.priceUsd ? `${((t!.costUsd / t!.priceUsd) * 100).toFixed(0)}%` : '—'}
                  sub={`${t!.priced} reports with a known price`}
                />
              </div>
              <p className="text-ui text-muted-foreground">
                Reports finished since the server last started; the server keeps the running ones in
                memory.
              </p>
              <Panel title="Each paid report" sub="Newest first." flush>
                <div className={tableWrap}>
                  <table className="w-full">
                    <thead>
                      <tr>
                        <th className={th}>Report</th>
                        <th className={th}>Market</th>
                        <th className={th}>State</th>
                        <th className={`${th} text-right`}>AI cost</th>
                        <th className={`${th} text-right`}>Ceiling</th>
                        <th className={`${th} text-right`}>Paid</th>
                        <th className={`${th} text-right`}>Share</th>
                        <th className={th}>When</th>
                      </tr>
                    </thead>
                    <tbody>
                      {q.data.reports.map((r) => (
                        <tr key={r.ref} className={rowCls}>
                          <td className={`${td} fact text-xs`}>{r.ref}</td>
                          <td className={td}>{r.market?.toUpperCase() ?? '—'}</td>
                          <td className={td}>{r.status}</td>
                          <td className={`${td} tabular text-right`}>{usd(r.costUsd)}</td>
                          <td className={`${td} tabular text-right`}>{usd(r.capUsd)}</td>
                          <td className={`${td} tabular text-right`}>
                            {r.priceUsd == null ? '—' : money(r.priceUsd, 'USD')}
                          </td>
                          <td className={`${td} tabular text-right`}>
                            {r.costShare == null ? '—' : `${(r.costShare * 100).toFixed(0)}%`}
                          </td>
                          <td className={`${td} tabular whitespace-nowrap`}>{when(r.at)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  {!q.data.reports.length && (
                    <p className="px-5 pb-5 text-ui text-muted-foreground">
                      No paid report in this period.
                    </p>
                  )}
                </div>
              </Panel>
            </>
          )}
        </>
      )}
    </Screen>
  );
}
