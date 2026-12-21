// Backup to the parent's Google Drive (hidden app folder): drawings as PNG + one snapshot.json of profiles, rules, usage
// and artwork records. Runs only with backup consent, a Google account and a connection. Never strokes, photos or voice clips.
import { AppState } from 'react-native';

import { getDb } from '@/db/database';
import { getMeta, setMeta } from '@/db/repositories/metaRepo';
import type { SqlValue } from '@/db/types';

import { useAccountStore } from './account';
import { deleteFile, downloadTo, listFiles, putFile, readText } from './drive';
import { fileExists, readBase64 } from './files';

export const CONSENT_SYNC_KEY = 'consent_sync';
const APP = 'appDataFolder';
const SNAPSHOT = 'snapshot.json';
const EVERY_MS = 5 * 60 * 1000;
const TABLES = ['kid_profile', 'time_rule', 'usage_day', 'artwork'] as const;
type Row = Record<string, SqlValue>;
export interface Snapshot {
  version: 1;
  savedAt: number;
  kid_profile: Row[];
  time_rule: Row[];
  usage_day: Row[];
  artwork: Row[];
}
let running = false;

// Drive file name for an artwork PNG.
export const artFileName = (id: string) => `art_${id}.png`;

// True when the parent agreed to backup.
export async function hasSyncConsent(): Promise<boolean> {
  return (await getMeta(CONSENT_SYNC_KEY)) === 'true';
}

// Stores the backup choice; turning it on queues every current drawing.
export async function setSyncConsent(on: boolean): Promise<void> {
  await setMeta(CONSENT_SYNC_KEY, on ? 'true' : 'false');
  if (!on) return;
  const db = await getDb();
  await db.run(
    "INSERT INTO sync_queue (table_name, row_key, op, created_at) SELECT 'artwork', id, 'upsert', ? FROM artwork WHERE trashed_at IS NULL AND activity != 'flipbook_frame'",
    [Date.now()],
  );
}

// Rows still waiting to upload.
export async function pendingCount(): Promise<number> {
  const db = await getDb();
  return (await db.get<{ n: number }>("SELECT COUNT(*) AS n FROM sync_queue WHERE table_name = 'artwork'"))?.n ?? 0;
}

// Validates a downloaded snapshot (null when it is not one of ours).
export function parseSnapshot(text: string): Snapshot | null {
  try {
    const v = JSON.parse(text) as Partial<Snapshot>;
    if (v.version !== 1 || !TABLES.every((t) => Array.isArray(v[t]))) return null;
    return v as Snapshot;
  } catch {
    return null;
  }
}

// Builds the snapshot from the local database.
export async function buildSnapshot(): Promise<Snapshot> {
  const db = await getDb();
  return {
    version: 1,
    savedAt: Date.now(),
    kid_profile: await db.all<Row>('SELECT * FROM kid_profile'),
    time_rule: await db.all<Row>('SELECT * FROM time_rule'),
    usage_day: await db.all<Row>('SELECT * FROM usage_day'),
    artwork: await db.all<Row>("SELECT * FROM artwork WHERE trashed_at IS NULL AND activity != 'flipbook_frame'"),
  };
}

// One backup pass: artwork queue oldest first (stop at first error), then the snapshot. Returns uploads done.
export async function runSync(): Promise<number> {
  if (running) return 0;
  running = true;
  try {
    if (useAccountStore.getState().account?.provider !== 'google' || !(await hasSyncConsent())) return 0;
    const db = await getDb();
    const rows = await db.all<{ id: number; table_name: string; row_key: string; op: string }>('SELECT id, table_name, row_key, op FROM sync_queue ORDER BY id ASC');
    let done = 0;
    for (const r of rows) {
      try {
        if (r.table_name === 'artwork') {
          const a = await db.get<{ png_path: string; trashed_at: number | null }>('SELECT png_path, trashed_at FROM artwork WHERE id = ?', [r.row_key]);
          if (r.op === 'delete' || !a || a.trashed_at !== null) {
            for (const f of await listFiles(APP, artFileName(r.row_key))) await deleteFile(f.id);
          } else {
            const b64 = await readBase64(a.png_path);
            if (b64) await putFile(APP, artFileName(r.row_key), 'image/png', b64);
          }
        }
      } catch (e) {
        console.warn('[backup] upload failed; retry next run', e);
        break;
      }
      await db.run('DELETE FROM sync_queue WHERE id = ?', [r.id]);
      done++;
    }
    if (done > 0 || !(await getMeta('backup_snapshot_at'))) {
      const b64 = btoa(unescape(encodeURIComponent(JSON.stringify(await buildSnapshot()))));
      await putFile(APP, SNAPSHOT, 'application/json', b64);
      await setMeta('backup_snapshot_at', String(Date.now()));
    }
    return done;
  } catch (e) {
    console.warn('[backup] run failed', e);
    return 0;
  } finally {
    running = false;
  }
}

const IDENT = /^[a-z_]+$/;

// Restores profiles, rules, usage (MAX of counters, so reinstalling never lowers used time) and drawings. Returns drawings restored.
export async function restoreBackup(): Promise<number> {
  const snap = (await listFiles(APP, SNAPSHOT))[0];
  if (!snap) return 0;
  const s = parseSnapshot(await readText(snap.id));
  if (!s) return 0;
  const db = await getDb();
  const insert = async (table: string, row: Row, tail = '') => {
    const cols = Object.keys(row).filter((c) => IDENT.test(c));
    await db.run(`INSERT ${tail ? '' : 'OR IGNORE '}INTO ${table} (${cols.join(', ')}) VALUES (${cols.map(() => '?').join(', ')})${tail}`, cols.map((c) => row[c]));
  };
  for (const r of s.kid_profile) await insert('kid_profile', r);
  for (const r of s.time_rule) await insert('time_rule', r);
  for (const r of s.usage_day) {
    await insert('usage_day', r, ' ON CONFLICT(kid_id, day_key) DO UPDATE SET used_sec = MAX(used_sec, excluded.used_sec), sessions = MAX(sessions, excluded.sessions), extensions_used = MAX(extensions_used, excluded.extensions_used)');
  }
  const files = new Map((await listFiles(APP)).map((f) => [f.name, f.id]));
  let restored = 0;
  for (const r of s.artwork) {
    const id = String(r.id);
    const kid = String(r.kid_id);
    const rel = `art/${kid}/${id}.png`;
    const fid = files.get(artFileName(id));
    if (!fid) continue;
    if (!fileExists(rel)) await downloadTo(fid, rel);
    await insert('artwork', { ...r, png_path: rel, thumb_path: rel, strokes_path: null });
    restored++;
  }
  return restored;
}

// Deletes everything in the backup folder (delete-all).
export async function deleteBackup(): Promise<void> {
  for (const f of await listFiles(APP)) await deleteFile(f.id);
}

// Runs now and every 5 minutes in the foreground; returns a stop function.
export function startSyncLoop(): () => void {
  void runSync();
  let timer: ReturnType<typeof setInterval> | null = setInterval(() => void runSync(), EVERY_MS);
  const sub = AppState.addEventListener('change', (st) => {
    if (st === 'active') {
      void runSync();
      if (!timer) timer = setInterval(() => void runSync(), EVERY_MS);
    } else if (timer) {
      clearInterval(timer);
      timer = null;
    }
  });
  return () => {
    if (timer) clearInterval(timer);
    sub.remove();
  };
}
