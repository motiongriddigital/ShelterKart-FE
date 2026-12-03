'use client';
import Link from 'next/link';
import { useState } from 'react';
import { BarChart3 } from 'lucide-react';
import { BarList } from '@/app/(admin)/admin/components/BarList';
import { SegTabs } from '@/app/(admin)/admin/components/SegTabs';
import { useAdminQuery } from '@/hooks/useAdminQuery';
import type { AdminReport, Tax } from '@/types/admin';
import type {
  ApiOrder,
  ApiOrders,
  ApiRefunds,
  ApiSalesSeries,
  ApiSalesSummary,
} from '@/types/adminLive';
import { fmt, money } from '@/utils/format';
import { Bars } from '../kit/Bars';
import { Badge, Panel, Stat, btn, rowCls, tableWrap, td, th, when } from '../kit/Panel';
import { LiveOnly, QueryNotice, Screen } from './LiveGate';

type Days = '7' | '30' | '90';
const DAY_TABS: { id: Days; label: string }[] = [
  { id: '7', label: '7 days' },
  { id: '30', label: '30 days' },
  { id: '90', label: '90 days' },
];
const PAGE = 50;
const STATUS_TONE = { paid: 'good', refunded: 'warn', pending_payment: 'mute' } as const;
const STATUS_LABEL = { paid: 'paid', refunded: 'refunded', pending_payment: 'not paid yet' };

const usd = (v: number | null | undefined) => (v == null ? '—' : money(v, 'USD'));
const pct = (v: number | null | undefined, digits = 1) =>
  v == null ? '—' : `${(v * 100).toFixed(digits)}%`;
const change = (v: number | null) =>
  v == null ? 'no earlier period' : `${v > 0 ? '+' : ''}${v}% on the period before`;
const dayLabel = (d: string) =>
  new Date(`${d}T00:00:00Z`).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });

function NoDatabase() {
  return (
    <div className="card-surface p-5 text-ui text-muted-foreground">
      The server runs without a database, so it keeps no sales. Set DATABASE_URL on the server.
    </div>
  );
}

function DaysPicker({ value, onChange }: { value: Days; onChange: (d: Days) => void }) {
  return <SegTabs label="Period" value={value} onChange={onChange} tabs={DAY_TABS} />;
}

export function SalesOverview() {
  const [days, setDays] = useState<Days>('30');
  const summary = useAdminQuery<ApiSalesSummary>(`/api/admin/sales/summary?days=${days}`);
  const series = useAdminQuery<ApiSalesSeries>(`/api/admin/sales/series?days=${days}`);
  const waiting = [summary, series].find((q) => q.status === 'error' || q.data === null);
  const s = summary.data;
  const c = s?.current;

  return (
    <Screen title="Sales" icon={BarChart3} actions={<DaysPicker value={days} onChange={setDays} />}>
      {!summary.live ? (
        <LiveOnly what="sales" />
      ) : waiting ? (
        <QueryNotice q={waiting} />
      ) : !s!.stored ? (
        <NoDatabase />
      ) : (
        <>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <Stat
              label="Paid orders"
              value={fmt(c!.orders)}
              sub={`average ${usd(c!.avgOrderUsd)} · ${change(s!.change.orders)}`}
            />
            <Stat
              label="Gross, in US dollars"
              value={usd(c!.grossUsd)}
              sub={change(s!.change.grossUsd)}
            />
            <Stat
              label="Refunded"
              value={usd(c!.refundedUsd)}
              sub={`${c!.refunds} refunds, ${pct(c!.refundRate)} of orders`}
              tone={c!.refundRate != null && c!.refundRate > 0.1 ? 'warn' : undefined}
            />
            <Stat
              label="Checkout to paid"
              value={pct(c!.checkoutToPaid, 0)}
              sub={`${c!.unpaidCheckouts} checkouts not paid`}
              tone={c!.checkoutToPaid != null && c!.checkoutToPaid < 0.3 ? 'warn' : undefined}
            />
          </div>
          {s!.unconvertedOrders > 0 && (
            <p className="text-ui text-status-warn-text">
              {s!.unconvertedOrders} orders are in a currency the price book has no rate for, so
              they are not in the dollar totals.
            </p>
          )}
          <div className="grid gap-4 lg:grid-cols-3">
            <Panel
              className="lg:col-span-2"
              title="Gross per day"
              sub="Paid orders in US dollars, at the price book's rates. Hover a bar for its day."
            >
              <Bars
                name="US dollars"
                format={(v) => `$${fmt(Math.round(v))}`}
                rows={series.data!.daily.map((d) => ({
                  label: dayLabel(d.day),
                  value: d.grossUsd,
                }))}
              />
            </Panel>
            <Panel title="Top countries" sub="Gross in US dollars, by the buyer's country.">
              <BarList
                items={s!.top.map((t) => ({ key: t.key, count: Math.round(t.usd) }))}
                label={(x) => x.key.toUpperCase()}
              />
            </Panel>
          </div>
          <Panel
            title="By currency"
            sub="What was charged, in the currency it was charged in."
            flush
          >
            <div className={tableWrap}>
              <table className="w-full">
                <thead>
                  <tr>
                    <th className={th}>Currency</th>
                    <th className={`${th} text-right`}>Orders</th>
                    <th className={`${th} text-right`}>Gross</th>
                    <th className={`${th} text-right`}>Tax</th>
                    <th className={`${th} text-right`}>Net</th>
                    <th className={`${th} text-right`}>Refunded</th>
                  </tr>
                </thead>
                <tbody>
                  {series.data!.byCurrency.map((r) => (
                    <tr key={r.currency} className={rowCls}>
                      <td className={`${td} font-medium`}>{r.currency}</td>
                      <td className={`${td} tabular text-right`}>{fmt(r.orders)}</td>
                      <td className={`${td} tabular text-right`}>{money(r.gross, r.currency)}</td>
                      <td className={`${td} tabular text-right`}>{money(r.tax, r.currency)}</td>
                      <td className={`${td} tabular text-right`}>{money(r.net, r.currency)}</td>
                      <td className={`${td} tabular text-right`}>
                        {r.refunded ? money(r.refunded, r.currency) : '—'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {!series.data!.byCurrency.length && (
                <p className="px-5 pb-5 text-ui text-muted-foreground">
                  No paid orders in this period.
                </p>
              )}
            </div>
          </Panel>
        </>
      )}
    </Screen>
  );
}

function Pager({
  total,
  offset,
  onChange,
}: {
  total: number;
  offset: number;
  onChange: (o: number) => void;
}) {
  if (total <= PAGE) return null;
  return (
    <div className="flex items-center gap-2 px-5 pb-4 pt-2 text-ui text-muted-foreground">
      <span className="tabular">
        {offset + 1} to {Math.min(total, offset + PAGE)} of {fmt(total)}
      </span>
      <span className="flex-1" />
      <button className={btn} disabled={offset === 0} onClick={() => onChange(offset - PAGE)}>
        Newer
      </button>
      <button
        className={btn}
        disabled={offset + PAGE >= total}
        onClick={() => onChange(offset + PAGE)}
      >
        Older
      </button>
    </div>
  );
}

type StatusFilter = 'all' | ApiOrder['status'];

export function OrdersView() {
  const [days, setDays] = useState<Days>('30');
  const [status, setStatus] = useState<StatusFilter>('all');
  const [offset, setOffset] = useState(0);
  const params = new URLSearchParams({ days, limit: String(PAGE), offset: String(offset) });
  if (status !== 'all') params.set('status', status);
  const orders = useAdminQuery<ApiOrders>(`/api/admin/sales/orders?${params}`);
  const pick =
    <T,>(set: (v: T) => void) =>
    (v: T) => {
      set(v);
      setOffset(0);
    };

  return (
    <Screen
      title="Orders"
      icon={BarChart3}
      actions={<DaysPicker value={days} onChange={pick(setDays)} />}
    >
      {!orders.live ? (
        <LiveOnly what="orders" />
      ) : (
        <>
          <QueryNotice q={orders} />
          {orders.data && !orders.data.stored && <NoDatabase />}
          {orders.data?.stored && (
            <Panel
              title="Every checkout"
              sub="Newest first. Amounts are in the currency the buyer paid in."
              actions={
                <SegTabs
                  label="Status"
                  value={status}
                  onChange={pick(setStatus)}
                  tabs={[
                    { id: 'all', label: 'All' },
                    { id: 'paid', label: 'Paid' },
                    { id: 'refunded', label: 'Refunded' },
                    { id: 'pending_payment', label: 'Not paid' },
                  ]}
                />
              }
              flush
            >
              <div className={tableWrap}>
                <table className="w-full">
                  <thead>
                    <tr>
                      <th className={th}>Report</th>
                      <th className={th}>Status</th>
                      <th className={`${th} text-right`}>Amount</th>
                      <th className={`${th} text-right`}>Tax</th>
                      <th className={th}>Country</th>
                      <th className={th}>Paid with</th>
                      <th className={th}>When</th>
                      <th className={th}>Buyer</th>
                    </tr>
                  </thead>
                  <tbody>
                    {orders.data.orders.map((o) => (
                      <tr key={o.id} className={rowCls}>
                        <td className={`${td} fact text-xs`}>{o.reportRef}</td>
                        <td className={td}>
                          <Badge tone={STATUS_TONE[o.status] ?? 'mute'}>
                            {STATUS_LABEL[o.status] ?? o.status}
                          </Badge>
                        </td>
                        <td className={`${td} tabular text-right`}>
                          {money(o.amount, o.currency)}
                        </td>
                        <td className={`${td} tabular text-right`}>
                          {o.tax ? money(o.tax, o.currency) : '—'}
                        </td>
                        <td className={td}>
                          {(o.billingCountry || o.buyerCountry || '—').toUpperCase()}
                        </td>
                        <td className={`${td} capitalize`}>{o.provider ?? '—'}</td>
                        <td className={`${td} tabular whitespace-nowrap`}>
                          {when(o.paidAt ?? o.createdAt)}
                        </td>
                        <td className={td}>
                          {o.userId ? (
                            <Link
                              href={`/admin/users/${o.userId}`}
                              className="text-ui underline underline-offset-2"
                            >
                              Open
                            </Link>
                          ) : (
                            '—'
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {!orders.data.orders.length && (
                  <p className="px-5 pb-5 text-ui text-muted-foreground">
                    No orders match in this period.
                  </p>
                )}
              </div>
              <Pager total={orders.data.total} offset={offset} onChange={setOffset} />
            </Panel>
          )}
        </>
      )}
    </Screen>
  );
}

export function RefundsView() {
  const [days, setDays] = useState<Days>('90');
  const [offset, setOffset] = useState(0);
  const refunds = useAdminQuery<ApiRefunds>(
    `/api/admin/sales/refunds?days=${days}&limit=${PAGE}&offset=${offset}`,
  );
  return (
    <Screen
      title="Refunds"
      icon={BarChart3}
      actions={
        <DaysPicker
          value={days}
          onChange={(d) => {
            setDays(d);
            setOffset(0);
          }}
        />
      }
    >
      {!refunds.live ? (
        <LiveOnly what="refunds" />
      ) : (
        <>
          <QueryNotice q={refunds} />
          {refunds.data && !refunds.data.stored && <NoDatabase />}
          {refunds.data?.stored && (
            <Panel
              title="Money given back"
              sub="Newest first. Refunds are started from the payment provider's dashboard or the review queue."
              flush
            >
              <div className={tableWrap}>
                <table className="w-full">
                  <thead>
                    <tr>
                      <th className={th}>Report</th>
                      <th className={`${th} text-right`}>Amount</th>
                      <th className={`${th} text-right`}>Tax given back</th>
                      <th className={th}>Why</th>
                      <th className={th}>Status</th>
                      <th className={th}>Country</th>
                      <th className={th}>When</th>
                    </tr>
                  </thead>
                  <tbody>
                    {refunds.data.refunds.map((r) => (
                      <tr key={r.id} className={rowCls}>
                        <td className={`${td} fact text-xs`}>{r.reportRef}</td>
                        <td className={`${td} tabular text-right`}>
                          {money(r.amount, r.currency)}
                        </td>
                        <td className={`${td} tabular text-right`}>
                          {r.taxReversed ? money(r.taxReversed, r.currency) : '—'}
                        </td>
                        <td className={`${td} max-w-xs text-muted-foreground`}>
                          {r.reason ?? '—'}
                        </td>
                        <td className={td}>
                          <Badge tone={r.status === 'processed' ? 'good' : 'warn'}>
                            {r.status}
                          </Badge>
                        </td>
                        <td className={td}>{(r.buyerCountry ?? '—').toUpperCase()}</td>
                        <td className={`${td} tabular whitespace-nowrap`}>{when(r.createdAt)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {!refunds.data.refunds.length && (
                  <p className="px-5 pb-5 text-ui text-muted-foreground">
                    No refunds in this period.
                  </p>
                )}
              </div>
              <Pager total={refunds.data.total} offset={offset} onChange={setOffset} />
            </Panel>
          )}
        </>
      )}
    </Screen>
  );
}

type TaxLive = {
  progress: (Tax['progress'][number] & { country: string; mode?: string })[];
  off: { iso?: string; name: string; reason: string }[];
};
const OFF_REASON: Record<string, string> = {
  registration_missing: 'No tax registration set (GSTIN for India)',
  registration_required: 'Must register for tax before selling',
  no_payment_route: 'No payment provider covers it yet',
  unverified: 'Tax rules not verified yet',
};
const LEVEL_TONE: Record<string, 'good' | 'warn' | 'bad' | 'mute'> = {
  ok: 'good',
  watch: 'mute',
  alert: 'warn',
  reached: 'bad',
  registered: 'good',
};

export function TaxView() {
  const tax = useAdminQuery<TaxLive>('/api/admin/tax');
  return (
    <Screen title="Tax exposure" icon={BarChart3}>
      {!tax.live ? (
        <LiveOnly what="tax figures" />
      ) : (
        <>
          <QueryNotice q={tax} />
          {tax.data && (
            <>
              <Panel
                title="Sales against each registration threshold"
                sub="Where we sell without registering, how close the sales are to the amount that makes registration necessary."
                flush
              >
                <div className={tableWrap}>
                  <table className="w-full">
                    <thead>
                      <tr>
                        <th className={th}>Country</th>
                        <th className={th}>Thresholds</th>
                        <th className={`${th} text-right`}>Closest</th>
                        <th className={th}>State</th>
                      </tr>
                    </thead>
                    <tbody>
                      {tax.data.progress.map((p) => (
                        <tr key={p.country} className={rowCls}>
                          <td className={`${td} font-medium`}>{p.name}</td>
                          <td className={`${td} text-muted-foreground`}>
                            {p.thresholds.map((t, i) => (
                              <span key={i} className="tabular block">
                                {money(t.sales, t.currency)} of {money(t.amount, t.currency)}
                                {t.basis ? ` (${t.basis})` : ''}
                              </span>
                            ))}
                          </td>
                          <td className={`${td} tabular text-right`}>{pct(p.pct, 0)}</td>
                          <td className={td}>
                            <Badge tone={LEVEL_TONE[p.level] ?? 'mute'}>{p.level}</Badge>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  {!tax.data.progress.length && (
                    <p className="px-5 pb-5 text-ui text-muted-foreground">
                      No country is being watched yet.
                    </p>
                  )}
                </div>
              </Panel>
              <Panel
                title="Not on sale"
                sub="Countries where buyers cannot pay yet, and why."
                flush
              >
                <div className={tableWrap}>
                  <table className="w-full">
                    <tbody>
                      {tax.data.off.map((o) => (
                        <tr key={o.iso ?? o.name} className={rowCls}>
                          <td className={`${td} font-medium`}>{o.name}</td>
                          <td className={`${td} text-muted-foreground`}>
                            {OFF_REASON[o.reason] ?? o.reason}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </Panel>
            </>
          )}
        </>
      )}
    </Screen>
  );
}

export function ReportsSoldView() {
  const reports = useAdminQuery<{ reports: AdminReport[] }>('/api/admin/reports');
  return (
    <Screen title="Reports sold" icon={BarChart3}>
      {!reports.live ? (
        <LiveOnly what="reports" />
      ) : (
        <>
          <QueryNotice q={reports} />
          {reports.data && (
            <Panel
              title="Reports and how often they sold"
              sub="Every report the server holds, with its paid unlocks."
              flush
            >
              <div className={tableWrap}>
                <table className="w-full">
                  <thead>
                    <tr>
                      <th className={th}>Report</th>
                      <th className={th}>Place</th>
                      <th className={th}>Developer</th>
                      <th className={`${th} text-right`}>Sold</th>
                      <th className={`${th} text-right`}>Price</th>
                      <th className={th}>Checked</th>
                    </tr>
                  </thead>
                  <tbody>
                    {reports.data.reports.map((r) => (
                      <tr key={r.ref} className={rowCls}>
                        <td className={td}>
                          <span className="block font-medium">{r.title}</span>
                          <span className="fact text-xs text-muted-foreground">{r.ref}</span>
                        </td>
                        <td className={td}>
                          {[r.place, r.market?.toUpperCase()].filter(Boolean).join(', ') || '—'}
                        </td>
                        <td className={td}>{r.developer ?? '—'}</td>
                        <td className={`${td} tabular text-right`}>{r.paid ?? 0}</td>
                        <td className={`${td} tabular text-right`}>
                          {r.price ? money(r.price.amount, r.price.currency) : '—'}
                        </td>
                        <td className={`${td} tabular whitespace-nowrap`}>
                          {r.checkedAt ? when(r.checkedAt) : '—'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {!reports.data.reports.length && (
                  <p className="px-5 pb-5 text-ui text-muted-foreground">
                    No reports on the server yet.
                  </p>
                )}
              </div>
            </Panel>
          )}
        </>
      )}
    </Screen>
  );
}
