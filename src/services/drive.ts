// Tiny Google Drive REST client (no SDK): hidden app folder for backups, a shared folder for the Family Gallery.
import { File, Paths } from 'expo-file-system';

import { googleAccessToken } from './account';

const API = 'https://www.googleapis.com/drive/v3';
const UPLOAD = 'https://www.googleapis.com/upload/drive/v3/files';
export const FOLDER_MIME = 'application/vnd.google-apps.folder';

export interface DriveFile {
  id: string;
  name: string;
}

// Drive query for files with a name inside a parent (quotes escaped).
export function nameQuery(name: string, parent: string): string {
  const esc = (s: string) => s.replace(/\\/g, '\\\\').replace(/'/g, "\\'");
  return `name = '${esc(name)}' and '${esc(parent)}' in parents and trashed = false`;
}

// multipart/related body with JSON metadata and base64 content.
export function multipartBody(boundary: string, metadata: Record<string, unknown>, mime: string, base64: string): string {
  return [
    `--${boundary}`,
    'Content-Type: application/json; charset=UTF-8',
    '',
    JSON.stringify(metadata),
    `--${boundary}`,
    `Content-Type: ${mime}`,
    'Content-Transfer-Encoding: base64',
    '',
    base64,
    `--${boundary}--`,
    '',
  ].join('\r\n');
}

async function call(url: string, init: RequestInit = {}): Promise<Response> {
  const token = await googleAccessToken();
  if (!token) throw new Error('not signed in with Google');
  const res = await fetch(url, { ...init, headers: { ...(init.headers as Record<string, string>), Authorization: `Bearer ${token}` } });
  if (!res.ok && res.status !== 404) throw new Error(`drive ${res.status}`);
  return res;
}

// Lists files in a parent ('appDataFolder' or a folder id), optionally by exact name.
export async function listFiles(parent: string, name?: string): Promise<DriveFile[]> {
  const q = name ? nameQuery(name, parent) : `'${parent}' in parents and trashed = false`;
  const spaces = parent === 'appDataFolder' ? 'appDataFolder' : 'drive';
  const out: DriveFile[] = [];
  let page = '';
  do {
    const res = await call(`${API}/files?spaces=${spaces}&pageSize=1000&fields=nextPageToken,files(id,name)&q=${encodeURIComponent(q)}${page ? `&pageToken=${page}` : ''}`);
    const body = (await res.json()) as { files?: DriveFile[]; nextPageToken?: string };
    out.push(...(body.files ?? []));
    page = body.nextPageToken ?? '';
  } while (page);
  return out;
}

// Creates or replaces a file by name in a parent; returns its id.
export async function putFile(parent: string, name: string, mime: string, base64: string): Promise<string> {
  const existing = (await listFiles(parent, name))[0];
  const boundary = `sc${Math.random().toString(36).slice(2)}`;
  const meta = existing ? { name } : { name, parents: [parent] };
  const res = await call(`${UPLOAD}${existing ? `/${existing.id}` : ''}?uploadType=multipart&fields=id`, {
    method: existing ? 'PATCH' : 'POST',
    headers: { 'Content-Type': `multipart/related; boundary=${boundary}` },
    body: multipartBody(boundary, meta, mime, base64),
  });
  return ((await res.json()) as { id: string }).id;
}

// Reads a text file.
export async function readText(id: string): Promise<string> {
  return (await call(`${API}/files/${id}?alt=media`)).text();
}

// Downloads a file to a path under the app's documents folder.
export async function downloadTo(id: string, rel: string): Promise<void> {
  const token = await googleAccessToken();
  if (!token) throw new Error('not signed in with Google');
  const dest = new File(Paths.document, rel);
  if (dest.exists) dest.delete();
  await File.downloadFileAsync(`${API}/files/${id}?alt=media`, dest, { headers: { Authorization: `Bearer ${token}` } });
}

// Deletes a file (missing is fine).
export async function deleteFile(id: string): Promise<void> {
  await call(`${API}/files/${id}`, { method: 'DELETE' });
}

// Finds or creates a folder in My Drive (only folders this app made are visible to it).
export async function ensureFolder(name: string): Promise<string> {
  const found = (await listFiles('root', name))[0];
  if (found) return found.id;
  const res = await call(`${API}/files?fields=id`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name, mimeType: FOLDER_MIME, parents: ['root'] }) });
  return ((await res.json()) as { id: string }).id;
}

// Anyone with the link can view (true) or not (false).
export async function setLinkSharing(id: string, on: boolean): Promise<void> {
  if (on) {
    await call(`${API}/files/${id}/permissions`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ role: 'reader', type: 'anyone' }) });
  } else {
    await call(`${API}/files/${id}/permissions/anyoneWithLink`, { method: 'DELETE' });
  }
}

// Browser link to a folder.
export const folderLink = (id: string) => `https://drive.google.com/drive/folders/${id}`;
