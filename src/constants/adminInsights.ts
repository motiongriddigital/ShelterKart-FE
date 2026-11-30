import type { ApiInsight } from '@/types/adminLive';

export type InsightTone = 'critical' | 'warning' | 'good' | 'info';
export type InsightIcon =
  | 'disputes'
  | 'held'
  | 'engine'
  | 'checkout'
  | 'traffic'
  | 'backup'
  | 'health'
  | 'funnel'
  | 'replies';

export type Insight = {
  id: string;
  tone: InsightTone;
  icon: InsightIcon;
  title: string;
  body: string;
  action?: string;
  href?: string;
};

export const SEED_INSIGHTS: Insight[] = [
  {
    id: 'disputes',
    tone: 'critical',
    icon: 'disputes',
    title: '2 reports of inaccuracy are open',
    body: 'Buyers say a possession date in a sample report disagrees with their agreement. The oldest is five days old.',
    action: 'Review them',
    href: '/admin',
  },
  {
    id: 'held',
    tone: 'warning',
    icon: 'held',
    title: '2 reports are held for a person',
    body: 'Negative findings in the UK and Ireland wait for release. Buyers see them as being checked and cannot unlock the report.',
    action: 'Open the queue',
    href: '/admin',
  },
  {
    id: 'engine',
    tone: 'warning',
    icon: 'engine',
    title: 'OpenAI hit a rate limit',
    body: '54 of 2,370 AI calls failed since the server started. Other engines took over for most of them.',
    action: 'See the AI engine',
    href: '/admin/ai-engine',
  },
  {
    id: 'checkout',
    tone: 'good',
    icon: 'checkout',
    title: 'Checkout is holding at 66%',
    body: 'Two in three buyers who start a checkout pay. That is above the 50% target for the fourth week running.',
    action: 'See the funnel',
    href: '/admin/freemium',
  },
  {
    id: 'backup',
    tone: 'info',
    icon: 'backup',
    title: 'Next backup in 6 days',
    body: 'Backups run every two weeks and are encrypted. The last one finished without errors.',
    action: 'Backup schedule',
    href: '/admin/settings/backup-schedule',
  },
];

/** Where each page the server names lives in the console, and how the card words it. */
const PAGES: Record<string, { title: string; icon?: InsightIcon; action: string; href: string }> = {
  backups: {
    title: 'Backups',
    icon: 'backup',
    action: 'Backup schedule',
    href: '/admin/settings/backup-schedule',
  },
  health: {
    title: 'Health and errors',
    icon: 'health',
    action: 'Open health',
    href: '/admin/health',
  },
  sales: { title: 'Sales', icon: 'checkout', action: 'Open sales', href: '/admin/sales' },
  'ai-engine': {
    title: 'AI engine',
    icon: 'engine',
    action: 'See the AI engine',
    href: '/admin/ai-engine',
  },
  disputes: {
    title: 'Reports of inaccuracy',
    icon: 'disputes',
    action: 'Review them',
    href: '/admin',
  },
  replies: {
    title: 'Developer replies',
    icon: 'replies',
    action: 'Open the queue',
    href: '/admin',
  },
  funnel: {
    title: 'Free vs premium',
    icon: 'funnel',
    action: 'See the funnel',
    href: '/admin/freemium',
  },
  traffic: {
    title: 'Website traffic',
    icon: 'traffic',
    action: 'See traffic',
    href: '/admin/traffic',
  },
  overview: { title: 'Everything looks normal', action: 'Dashboard', href: '/admin' },
};
const TONES: Record<ApiInsight['tone'], InsightTone> = {
  bad: 'critical',
  warn: 'warning',
  info: 'info',
  good: 'good',
};

/** An insight from GET /api/admin/insights in the card's shape: the server's sentence is the body, the page names it. */
export function insightFromApi(x: ApiInsight): Insight {
  const page = PAGES[x.page] ?? PAGES.overview;
  return {
    id: x.id,
    tone: TONES[x.tone] ?? 'info',
    icon: page.icon ?? 'health',
    title: page.title,
    body: x.text,
    action: page.action,
    href: page.href,
  };
}
