// Family Gallery on the parent's Google Drive: one app-made folder; "anyone with the link" can view it.
// Kids never see the link; sharing a drawing uploads only that PNG.
import { getArtwork, setFamilyShared } from '@/db/repositories/artworkRepo';
import { deleteMeta, getMeta, setMeta } from '@/db/repositories/metaRepo';

import { useAccountStore } from './account';
import { deleteFile, ensureFolder, folderLink, listFiles, putFile, setLinkSharing } from './drive';
import { readBase64 } from './files';

export const GALLERY_FOLDER = 'Sleepy Crayons – Family Gallery';
const LINK_KEY = 'gallery_link_on';
const FOLDER_KEY = 'gallery_folder_id';

// File name for a shared drawing (date + id, no kid names).
export function galleryFileName(id: string, createdAt: number): string {
  return `${new Date(createdAt).toISOString().slice(0, 10)}_${id.slice(0, 8)}.png`;
}

const google = () => useAccountStore.getState().account?.provider === 'google';

async function folder(): Promise<string> {
  const known = await getMeta(FOLDER_KEY);
  if (known) return known;
  const id = await ensureFolder(GALLERY_FOLDER);
  await setMeta(FOLDER_KEY, id);
  return id;
}

// The share link while it is on, else null.
export async function activeShareLink(): Promise<string | null> {
  if (!google() || (await getMeta(LINK_KEY)) !== '1') return null;
  const id = await getMeta(FOLDER_KEY);
  return id ? folderLink(id) : null;
}

// Turns the link on and returns it (null without a Google account or on error).
export async function createShareLink(): Promise<string | null> {
  if (!google()) return null;
  try {
    const id = await folder();
    await setLinkSharing(id, true);
    await setMeta(LINK_KEY, '1');
    return folderLink(id);
  } catch (e) {
    console.warn('[familyGallery] create failed', e);
    return null;
  }
}

// Turns the link off (the folder stays in the parent's Drive, private).
export async function revokeShareLinks(): Promise<void> {
  const id = await getMeta(FOLDER_KEY);
  await setMeta(LINK_KEY, '0');
  if (id && google()) await setLinkSharing(id, false).catch((e: unknown) => console.warn('[familyGallery] revoke failed', e));
}

// Shares or unshares one drawing.
export async function shareArtwork(id: string, shared: boolean): Promise<void> {
  await setFamilyShared(id, shared);
  const a = await getArtwork(id);
  if (!a || !google()) return;
  try {
    const parent = await folder();
    const name = galleryFileName(a.id, a.createdAt);
    if (shared) {
      const b64 = await readBase64(a.pngPath);
      if (b64) await putFile(parent, name, 'image/png', b64);
    } else {
      for (const f of await listFiles(parent, name)) await deleteFile(f.id);
    }
  } catch (e) {
    console.warn('[familyGallery] upload failed', e);
  }
}

// Deletes the gallery folder (delete-all).
export async function deleteGallery(): Promise<void> {
  const id = await getMeta(FOLDER_KEY);
  if (id && google()) await deleteFile(id).catch(() => undefined);
  await deleteMeta(FOLDER_KEY);
  await deleteMeta(LINK_KEY);
}
