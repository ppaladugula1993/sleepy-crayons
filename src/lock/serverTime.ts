// Server time offset (A4 Clock rules): reads the HTTP Date header from Google on launch and every 10 min; stored in app_meta.
import { getMeta, setMeta } from '@/db/repositories/metaRepo';

export const SERVER_OFFSET_KEY = 'server_offset_ms';
const TIME_URL = 'https://www.googleapis.com/generate_204';

let cached: number | null = null;

// Last known offset (serverNow - Date.now()), or null if never synced.
export function getServerOffset(): number | null {
  return cached;
}

// Loads the stored offset into memory (call at startup before the first tick).
export async function loadServerOffset(): Promise<number | null> {
  try {
    const v = await getMeta(SERVER_OFFSET_KEY);
    cached = v !== null && Number.isFinite(Number(v)) ? Number(v) : null;
  } catch (e) {
    console.warn('[serverTime] load failed', e);
  }
  return cached;
}

// Offset from a Date header and the request's send/receive times (null when unusable).
export function offsetFromDateHeader(header: string | null, sentAt: number, receivedAt: number): number | null {
  if (!header) return null;
  const t = Date.parse(header);
  if (!Number.isFinite(t)) return null;
  return Math.round(t + 500 - (sentAt + receivedAt) / 2); // Date has 1 s resolution: assume the middle of that second
}

// Fetches the time and stores the offset; null when offline.
export async function syncServerTime(): Promise<number | null> {
  try {
    const sentAt = Date.now();
    const res = await fetch(TIME_URL, { method: 'GET', cache: 'no-store' });
    const offset = offsetFromDateHeader(res.headers.get('date'), sentAt, Date.now());
    if (offset === null) return null;
    cached = offset;
    await setMeta(SERVER_OFFSET_KEY, String(cached));
    return cached;
  } catch (e) {
    console.warn('[serverTime] sync failed', e);
    return null;
  }
}

// Test hook.
export function setServerOffsetForTesting(v: number | null): void {
  cached = v;
}
