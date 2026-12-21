// AI consent (A7 Consent screen): versioned, stored on this device; revoking turns Magic off.
import { setMeta } from '@/db/repositories/metaRepo';

import { useAccountStore } from './account';
import { CONSENT_KEY } from './ai';

export const CONSENT_VERSION = 1;
export const NICKNAME_KEY = 'ai_use_nickname';

// Turns Magic on (needs a signed-in parent). Returns false without an account.
export async function giveAiConsent(): Promise<boolean> {
  if (!useAccountStore.getState().account) return false;
  await setMeta(CONSENT_KEY, '1');
  await setMeta('ai_consent_version', String(CONSENT_VERSION));
  return true;
}

// Turns Magic off.
export async function revokeAiConsent(): Promise<void> {
  await setMeta(CONSENT_KEY, '0');
}
