'use client';
import { useState } from 'react';
import { toast } from 'sonner';
import { DatabaseBackup } from 'lucide-react';
import { useAdminQuery } from '@/hooks/useAdminQuery';
import { adminErrorMessage, authed } from '@/services/adminPeople';
import type { ApiBackupKeys, ApiBackupNotice, ApiBackups } from '@/types/adminLive';
import { Button } from '@/components/ui/Button';
import { Badge, Panel, Stat, btn, rowCls, tableWrap, td, th, when } from '../kit/Panel';
import { LiveOnly, QueryNotice, Screen } from './LiveGate';

const NOTICE_TONE = { ok: 'good', warn: 'warn', error: 'bad', off: 'mute' } as const;
const size = (b: number | null) =>
  b == null
    ? '—'
    : b >= 1e9
      ? `${(b / 1e9).toFixed(1)} GB`
      : b >= 1e6
        ? `${(b / 1e6).toFixed(1)} MB`
        : `${Math.round(b / 1e3)} kB`;

export function BackupScheduleView() {
  const backups = useAdminQuery<ApiBackups>('/api/admin/backups');
  const notice = useAdminQuery<ApiBackupNotice>('/api/admin/backups/notice');
  const [busy, setBusy] = useState(false);
  const waiting = [backups, notice].find((q) => q.status === 'error' || q.data === null);
  const b = backups.data;
  const n = notice.data?.notice;

  const run = () => {
    setBusy(true);
    authed<{ backup?: { fileName?: string } }>('/api/admin/backups/run', { method: 'POST' }).then(
      (r) => {
        setBusy(false);
        toast.success(`Backup written${r.backup?.fileName ? `: ${r.backup.fileName}` : ''}`);
        backups.reload();
        notice.reload();
      },
      (e: unknown) => {
        setBusy(false);
        toast.error(adminErrorMessage(e));
      },
    );
  };

  return (
    <Screen
      title="Backup schedule"
      icon={DatabaseBackup}
      actions={
        backups.live &&
        b?.enabled && (
          <Button variant="plain" className={btn} onClick={run} disabled={busy}>
            {busy ? 'Backing up' : 'Back up now'}
          </Button>
        )
      }
    >
      {!backups.live ? (
        <LiveOnly what="backups" />
      ) : waiting ? (
        <QueryNotice q={waiting} />
      ) : (
        <>
          <div className="card-surface flex items-center gap-3 p-4">
            <Badge tone={NOTICE_TONE[n!.level] ?? 'mute'}>
              {n!.level === 'off' ? 'off' : n!.overdue ? 'overdue' : n!.level}
            </Badge>
            <p className="text-ui">{n!.text}</p>
          </div>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <Stat
              label="Backups"
              value={b!.enabled ? 'On' : 'Off'}
              tone={b!.enabled ? 'good' : 'warn'}
              sub={
                b!.enabled
                  ? 'Encrypted before they are written'
                  : 'Set BACKUP_KEY_ID and a key on the server'
              }
            />
            <Stat label="How often" value={`Every ${b!.everyDays} days`} />
            <Stat label="Kept" value={`Last ${b!.keep}`} sub="Older files are deleted" />
            <Stat
              label="Next due"
              value={n!.nextDueAt ? when(n!.nextDueAt) : '—'}
              sub={`Written to the ${b!.destination}`}
            />
          </div>
          <p className="text-ui text-muted-foreground">
            The server writes each backup to its own disk. A copy must also leave the server every
            night (ops/offsite-backup.sh); the key must be kept somewhere other than this server.
          </p>
        </>
      )}
    </Screen>
  );
}

export function BackupHistoryView() {
  const q = useAdminQuery<ApiBackups>('/api/admin/backups');
  return (
    <Screen title="Backup history" icon={DatabaseBackup}>
      {!q.live ? (
        <LiveOnly what="backups" />
      ) : (
        <>
          <QueryNotice q={q} />
          {q.data && (
            <Panel title="Every backup" sub="Newest first. A failed backup says why." flush>
              <div className={tableWrap}>
                <table className="w-full">
                  <thead>
                    <tr>
                      <th className={th}>Started</th>
                      <th className={th}>Result</th>
                      <th className={th}>Started by</th>
                      <th className={th}>File</th>
                      <th className={`${th} text-right`}>Size</th>
                      <th className={th}>Key</th>
                    </tr>
                  </thead>
                  <tbody>
                    {q.data.backups.map((x) => (
                      <tr key={x.id} className={rowCls}>
                        <td className={`${td} tabular whitespace-nowrap`}>{when(x.startedAt)}</td>
                        <td className={td}>
                          <Badge
                            tone={
                              x.status === 'ok' ? 'good' : x.status === 'running' ? 'mute' : 'bad'
                            }
                          >
                            {x.status}
                          </Badge>
                          {x.error && (
                            <span className="mt-1 block text-xs text-status-down-text">
                              {x.error}
                            </span>
                          )}
                        </td>
                        <td className={td}>
                          {x.trigger === 'manual' ? 'a person' : 'the schedule'}
                        </td>
                        <td className={`${td} fact text-xs`} title={x.sha256 ?? undefined}>
                          {x.fileName ?? '—'}
                        </td>
                        <td className={`${td} tabular text-right`}>{size(x.sizeBytes)}</td>
                        <td className={`${td} fact text-xs`}>{x.keyId ?? '—'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {!q.data.backups.length && (
                  <p className="px-5 pb-5 text-ui text-muted-foreground">
                    No backup has been made yet.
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

export function BackupKeysView() {
  const q = useAdminQuery<ApiBackupKeys>('/api/admin/backups/keys');
  return (
    <Screen title="Encryption keys" icon={DatabaseBackup}>
      {!q.live ? (
        <LiveOnly what="keys" />
      ) : (
        <>
          <QueryNotice q={q} />
          {q.data && (
            <Panel
              title="Keys the server holds"
              sub="Only the key names are shown, never the keys. New backups use the active key; old keys stay so older backups can still be opened."
              flush
            >
              <div className={tableWrap}>
                <table className="w-full">
                  <thead>
                    <tr>
                      <th className={th}>Key</th>
                      <th className={th}>State</th>
                      <th className={th}>First used</th>
                      <th className={`${th} text-right`}>Age</th>
                    </tr>
                  </thead>
                  <tbody>
                    {q.data.keys.map((k) => (
                      <tr key={k.id} className={rowCls}>
                        <td className={`${td} fact text-xs`}>{k.id}</td>
                        <td className={td}>
                          <Badge tone={k.active ? 'good' : 'mute'}>
                            {k.active ? 'active' : 'old'}
                          </Badge>
                        </td>
                        <td className={`${td} tabular whitespace-nowrap`}>
                          {k.firstUsedAt ? when(k.firstUsedAt) : 'not yet'}
                        </td>
                        <td className={`${td} tabular text-right`}>
                          {k.ageDays == null ? '—' : `${k.ageDays} days`}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {!q.data.keys.length && (
                  <p className="px-5 pb-5 text-ui text-muted-foreground">
                    No key is set, so backups are off. Set BACKUP_KEY_ID and BACKUP_KEY_&lt;id&gt;
                    on the server.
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

/** Restoring is never done from the console: it is done by a person, into a scratch database first. */
export function BackupRestoreView() {
  return (
    <Screen title="Restore" icon={DatabaseBackup}>
      <Panel
        title="How to restore a backup"
        sub="Never restore over the live database. Rehearse this before the first real customer."
      >
        <ol className="list-decimal space-y-2 pl-5 text-ui">
          <li>
            Fetch the backup file (.skbk) from the off-site copy, and the key it names, from where
            the key is kept.
          </li>
          <li>Decrypt it with tools/backup-decrypt.js from the back-end repository.</li>
          <li>
            Restore it into a new, empty scratch database and compare the row counts with the live
            one.
          </li>
          <li>
            Only when the counts match and the owner agrees, point the server at the restored
            database or copy the missing rows across.
          </li>
          <li>Drop the scratch database afterwards.</li>
        </ol>
        <p className="mt-4 text-ui text-muted-foreground">
          The full steps are in docs/admin/BACKUPS-DESIGN.md and docs/RUNBOOK.md in the back end.
        </p>
      </Panel>
    </Screen>
  );
}
