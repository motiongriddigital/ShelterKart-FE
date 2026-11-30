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

export type ApiSalesWindow = {
  orders: number;
  grossUsd: number;
  refundedUsd: number;
  refunds: number;
  avgOrderUsd: number | null;
  refundRate: number | null;
  unpaidCheckouts: number;
  checkoutToPaid: number | null;
};
/** stored is false when the server has no database: every list is empty then, not missing. */
export type ApiSalesSummary = {
  stored: boolean;
  days: number;
  current: ApiSalesWindow;
  previous: ApiSalesWindow;
  change: { orders: number | null; grossUsd: number | null };
  unconvertedOrders: number;
  top: { key: string; usd: number }[];
};
export type ApiSalesSeries = {
  stored: boolean;
  days: number;
  daily: { day: string; orders: number; grossUsd: number; refundedUsd: number }[];
  byCurrency: {
    currency: string;
    orders: number;
    gross: number;
    tax: number;
    net: number;
    refunded: number;
  }[];
};
export type ApiOrder = {
  id: string;
  reportRef: string;
  status: 'paid' | 'refunded' | 'pending_payment';
  amount: number;
  currency: string;
  tax: number;
  net: number;
  refunded: number;
  buyerCountry: string | null;
  billingCountry: string | null;
  provider: string | null;
  createdAt: string;
  paidAt: string | null;
  userId: string | null;
};
export type ApiOrders = {
  stored: boolean;
  days: number;
  limit: number;
  offset: number;
  total: number;
  orders: ApiOrder[];
};
export type ApiRefund = {
  id: number;
  purchaseId: string;
  reportRef: string;
  amount: number;
  currency: string;
  taxReversed: number | null;
  reason: string | null;
  status: string;
  providerRef: string | null;
  buyerCountry: string | null;
  createdAt: string;
};
export type ApiRefunds = {
  stored: boolean;
  days: number;
  total: number;
  limit: number;
  offset: number;
  refunds: ApiRefund[];
};

export type ApiFunnelStage = {
  label: string;
  count: number;
  unit: string;
  ofPrevious: number | null;
  ofFirst: number | null;
  lost: number | null;
};
export type ApiFunnelPath = {
  stages: ApiFunnelStage[];
  largestDrop: { from: string; to: string; lost: number; percent: number } | null;
};
export type ApiFunnel = {
  stored: boolean;
  days: number;
  definition: string;
  visitors: ApiFunnelPath;
  newUsers: ApiFunnelPath & {
    abandonedCheckout: number;
    medianHoursToFirstPayment: number | null;
  };
  classes: {
    users: number;
    free: number;
    premium: number;
    premiumShare: number | null;
    active30d: { free: number; premium: number };
  } | null;
};

export type ApiEngineDay = {
  day: string;
  engine: string;
  role: string;
  calls: number;
  failures: number;
  rescues: number;
  tokensIn: number;
  tokensOut: number;
  searches: number;
  costUsd: number;
  costedCalls: number;
  avgMs: number | null;
};
export type ApiEngineHistory = {
  days: number;
  totals: {
    calls: number;
    failures: number;
    rescues: number;
    tokensIn: number;
    tokensOut: number;
    searches: number;
    costUsd: number;
    costedCalls: number;
  };
  byEngine: {
    engine: string;
    calls: number;
    failures: number;
    rescues: number;
    tokensIn: number;
    tokensOut: number;
    costUsd: number;
  }[];
  rows: ApiEngineDay[];
};
export type ApiEngineCosts = {
  days: number;
  reports: {
    ref: string;
    market: string | null;
    status: string;
    at: string | null;
    costUsd: number;
    capUsd: number | null;
    priceUsd: number | null;
    costShare: number | null;
  }[];
  totals: {
    reports: number;
    costUsd: number;
    avgCostUsd: number;
    priced: number;
    priceUsd: number;
  };
};
export type ApiCosts = {
  today: { date: string; usd: number; byMarket: Record<string, number> };
  limits: {
    alertUsd: number;
    maxUsd: number;
    paused: boolean;
    capShare: number;
    dailyCap: number;
    marketCap: number;
  };
};

export type ApiBackup = {
  id: number;
  startedAt: string;
  finishedAt: string | null;
  trigger: string;
  status: string;
  fileName: string | null;
  sizeBytes: number | null;
  sha256: string | null;
  keyId: string | null;
  destination: string | null;
  error: string | null;
};
export type ApiBackups = {
  enabled: boolean;
  everyDays: number;
  keep: number;
  destination: string;
  recordsAvailable: boolean;
  backups: ApiBackup[];
};
export type ApiBackupKeys = {
  keys: { id: string; active: boolean; firstUsedAt: string | null; ageDays: number | null }[];
};
export type ApiBackupNotice = {
  notice: {
    level: 'ok' | 'warn' | 'error' | 'off';
    text: string;
    lastOkAt: string | null;
    nextDueAt: string | null;
    overdue: boolean;
    everyDays: number;
  };
};
