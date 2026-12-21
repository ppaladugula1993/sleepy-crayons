// Content packs: extra coloring pages listed in a catalog.json on any static host (EXPO_PUBLIC_CONTENT_URL, e.g. Vercel Blob).
// Lets the owner add pages without any app release. Pages are downloaded once and kept for offline use.
import { Directory, File, Paths } from 'expo-file-system';
import { z } from 'zod';

import { getMeta, setMeta } from '@/db/repositories/metaRepo';
import { fileExists, fileUri } from '@/services/files';

const CATALOG_KEY = 'content_catalog';
const TIMEOUT_MS = 8000;
const CATEGORIES = ['animals', 'vehicles', 'fantasy', 'nature', 'food', 'letters', 'fun'] as const;

const catalogSchema = z.object({
  version: z.number(),
  pages: z
    .array(
      z.object({
        id: z.string().regex(/^[a-z0-9_]{1,40}$/),
        title: z.string().min(1).max(30),
        category: z.enum(CATEGORIES),
        url: z.string().url(),
      }),
    )
    .max(500),
});

export type Catalog = z.infer<typeof catalogSchema>;

export interface PackPage {
  id: string; // 'pack-<id>' (route id)
  title: string;
  category: (typeof CATEGORIES)[number];
  uri: string;
}

// Relative path of a downloaded pack page.
export const packPagePath = (id: string) => `content/pages/${id}.png`;

// Content host base URL (no trailing slash), or null when not set.
export function contentBase(): string | null {
  const b = process.env.EXPO_PUBLIC_CONTENT_URL;
  return b ? b.replace(/\/+$/, '') : null;
}

// URL of the catalog, or null without a content host.
export function catalogUrl(): string | null {
  const base = contentBase();
  return base ? `${base}/catalog.json` : null;
}

// Validates a catalog; null when it is not a valid catalog. Only https URLs under the content host are kept.
export function parseCatalog(raw: unknown, base = contentBase() ?? ''): Catalog | null {
  const r = catalogSchema.safeParse(raw);
  if (!r.success) return null;
  return { ...r.data, pages: r.data.pages.filter((p) => base.startsWith('https://') && p.url.startsWith(`${base}/`)) };
}

// Downloads the catalog and any new pages. Quiet on failure (offline, no catalog yet).
export async function syncContentPacks(): Promise<number> {
  const url = catalogUrl();
  if (!url) return 0;
  const ctl = new AbortController();
  const t = setTimeout(() => ctl.abort(), TIMEOUT_MS);
  try {
    const res = await fetch(url, { signal: ctl.signal });
    if (!res.ok) return 0;
    const cat = parseCatalog(await res.json());
    if (!cat) return 0;
    await setMeta(CATALOG_KEY, JSON.stringify(cat));
    const dir = new Directory(Paths.document, 'content/pages');
    if (!dir.exists) dir.create({ intermediates: true });
    let added = 0;
    for (const p of cat.pages) {
      if (fileExists(packPagePath(p.id))) continue;
      try {
        await File.downloadFileAsync(p.url, new File(Paths.document, packPagePath(p.id)));
        added++;
      } catch (e) {
        console.warn('[contentPacks] page download failed', e);
      }
    }
    return added;
  } catch (e) {
    console.warn('[contentPacks] sync failed', e);
    return 0;
  } finally {
    clearTimeout(t);
  }
}

// Pack pages already on the device.
export async function loadPackPages(): Promise<PackPage[]> {
  const raw = await getMeta(CATALOG_KEY);
  if (!raw) return [];
  let cat: Catalog | null = null;
  try {
    cat = parseCatalog(JSON.parse(raw));
  } catch {
    return [];
  }
  if (!cat) return [];
  return cat.pages.filter((p) => fileExists(packPagePath(p.id))).map((p) => ({ id: `pack-${p.id}`, title: p.title, category: p.category, uri: fileUri(packPagePath(p.id)) }));
}
