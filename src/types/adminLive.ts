// What the admin API answers, as read from the Express server (contract: ShelterKart-BE docs/api/openapi.yaml, tag Admin).
// Only the fields the console draws are listed.

export type ApiRegisterState = {
  market: string;
  label: string;
  state: string;
  reason: string | null;
  detail: string | null;
  consecutiveFailures: number;
  lastOkAt: string | null;
  checkedAt: string | null;
};
export type ApiSourceHealth = { markets: ApiRegisterState[] };

export type ApiRegisterHistory = {
  days: number;
  registers: {
    market: string;
    name: string;
    checks: number;
    healthy: number;
    uptime: number | null;
    latest: string | null;
  }[];
};

export type ApiErrorSummary = {
  hours: number;
  totals: { error?: number; warn?: number; info?: number };
  series: { hour: string; errors: number; warnings: number }[];
  topSources: { source: string; count: number }[];
};

export type ApiErrorEntry = {
  id: number;
  level: 'error' | 'warn' | 'info';
  source: string;
  message: string;
  detail: string | null;
  count: number;
  firstAt: string;
  lastAt: string;
};
export type ApiErrors = { errors: ApiErrorEntry[]; limit: number; offset: number };

export type ApiFailedJob = {
  id: string;
  kind: 'report' | 'delivery';
  ref: string;
  channel: 'email' | 'whatsapp' | null;
  to: string | null;
  failedAt: string | null;
  reason: string | null;
  attempts: number | null;
  retryable: boolean;
};
export type ApiFailedJobs = { total: number; jobs: ApiFailedJob[] };

export type ApiDeliveryEntry = {
  ref: string;
  channel: 'email' | 'whatsapp';
  to?: string;
  ok: boolean;
  error?: string;
  attempt: number;
  at: string;
};
export type ApiDelivery = {
  email: string | null;
  whatsapp: boolean;
  recent: ApiDeliveryEntry[];
};

export type ApiInsight = {
  id: string;
  tone: 'bad' | 'warn' | 'info' | 'good';
  page: string;
  text: string;
  value?: number;
};
export type ApiInsights = { at: string; insights: ApiInsight[] };
