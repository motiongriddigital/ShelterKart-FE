import type { ReactNode } from 'react';
import { PANELS } from '@/constants/adminPanels';
import {
  CohortsView,
  DevicesView,
  DropOffsView,
  FunnelView,
  LanguagesView,
  PagesView,
  SourcesView,
  TrafficOverview,
} from './AudienceViews';
import {
  BackupHistoryView,
  BackupKeysView,
  BackupRestoreView,
  BackupScheduleView,
} from './BackupViews';
import { AgentsView, EngineCostsView, EngineOverview, EnginesView } from './EngineViews';
import {
  DeliveryView,
  ErrorLogView,
  FailedJobsView,
  HealthOverview,
  RegistersView,
} from './HealthViews';
import { OrdersView, RefundsView, ReportsSoldView, SalesOverview, TaxView } from './SalesViews';
import { AppearanceView } from './SettingsViews';
import { UserMapView } from './UserMapView';
import { BansView, SessionsView, UserDetailView } from './UsersViews';

/** The built screens. A section or view not listed here shows its "Planned" page. */
export function viewFor(section: string, view?: string): ReactNode | null {
  const v = view ?? PANELS[section]?.groups[0]?.items[0]?.slug;
  if (!v) return null;
  if (section === 'users') {
    if (v === 'bans') return <BansView />;
    if (v === 'sessions') return <SessionsView />;
    return <UserDetailView id={v} />;
  }
  if (section === 'health') {
    if (v === 'overview') return <HealthOverview />;
    if (v === 'registers') return <RegistersView />;
    if (v === 'errors') return <ErrorLogView />;
    if (v === 'jobs') return <FailedJobsView />;
    if (v === 'delivery') return <DeliveryView />;
  }
  if (section === 'sales') {
    if (v === 'overview') return <SalesOverview />;
    if (v === 'orders') return <OrdersView />;
    if (v === 'refunds') return <RefundsView />;
    if (v === 'tax') return <TaxView />;
    if (v === 'reports') return <ReportsSoldView />;
  }
  if (section === 'freemium') {
    if (v === 'funnel') return <FunnelView />;
    if (v === 'drop-offs') return <DropOffsView />;
    if (v === 'cohorts') return <CohortsView />;
  }
  if (section === 'traffic') {
    if (v === 'overview') return <TrafficOverview />;
    if (v === 'pages') return <PagesView />;
    if (v === 'sources') return <SourcesView />;
    if (v === 'devices') return <DevicesView />;
    if (v === 'languages') return <LanguagesView />;
  }
  if (section === 'ai-engine') {
    if (v === 'overview') return <EngineOverview />;
    if (v === 'engines') return <EnginesView />;
    if (v === 'agents') return <AgentsView />;
    if (v === 'costs') return <EngineCostsView />;
  }
  if (section === 'settings') {
    if (v === 'appearance') return <AppearanceView />;
    if (v === 'backup-schedule') return <BackupScheduleView />;
    if (v === 'backup-history') return <BackupHistoryView />;
    if (v === 'backup-keys') return <BackupKeysView />;
    if (v === 'backup-restore') return <BackupRestoreView />;
  }
  if (section === 'map') return <UserMapView country={v} />;
  return null;
}
