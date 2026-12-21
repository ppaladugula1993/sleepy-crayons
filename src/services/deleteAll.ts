// "Delete all data" (A5 Account, store requirement): Drive backup + gallery, sign-out, then everything local.
import { getDb } from '@/db/database';
import { listKids } from '@/db/repositories/kidRepo';
import { lockController } from '@/lock/lockRuntime';
import { clearLockState } from '@/lock/lockStorage';
import { useSessionStore } from '@/state/sessionStore';

import { deleteKidArt } from './files';
import { clearPin } from './pinService';
import { useAccountStore, signOutAccount } from './account';
import { deleteBackup } from './backup';
import { deleteGallery } from './familyGallery';

const TABLES = ['sync_queue', 'ai_result', 'story', 'museum_exhibit', 'jigsaw_result', 'music_paint', 'flipbook', 'world_entity', 'voice_clip', 'custom_color', 'reward_earned', 'progress', 'artwork', 'usage_day', 'time_rule', 'kid_profile', 'app_meta'];

// Deletes the Google Drive backup and gallery (when signed in with Google), signs out, then wipes everything local.
// Returns false if the Drive copy could not be deleted (nothing local is touched then).
export async function deleteAllData(): Promise<boolean> {
  const account = useAccountStore.getState().account;
  if (account?.provider === 'google') {
    try {
      await deleteBackup();
      await deleteGallery();
    } catch (e) {
      console.warn('[deleteAll] drive delete failed', e);
      return false;
    }
  }
  if (account) await signOutAccount(true);
  await lockController.stop().catch(() => undefined);
  const kids = await listKids();
  for (const k of kids) {
    deleteKidArt(k.id);
    await clearLockState(k.id);
  }
  const db = await getDb();
  await db.transaction(async () => {
    for (const t of TABLES) await db.run(`DELETE FROM ${t}`).catch(() => undefined);
  });
  await clearPin();
  useSessionStore.getState().setActiveKid(null, 'big');
  return true;
}
