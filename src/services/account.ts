// Parent account without our own server: Google Sign-In (Drive backup + Family Gallery) or Sign in with Apple (iOS).
// The account id also becomes the RevenueCat app user id so purchases follow the parent.
import * as AppleAuthentication from 'expo-apple-authentication';
import { GoogleSignin } from '@react-native-google-signin/google-signin';
import { Platform } from 'react-native';
import { create } from 'zustand';

import { deleteMeta, getMeta, setMeta } from '@/db/repositories/metaRepo';

import { logInPurchases } from './purchases';

export interface Account {
  provider: 'google' | 'apple';
  id: string;
  email: string | null;
  name: string | null;
}

export const ACCOUNT_KEY = 'parent_account';
// Drive app folder (hidden backup) + files this app creates (Family Gallery folder).
export const DRIVE_SCOPES = ['https://www.googleapis.com/auth/drive.appdata', 'https://www.googleapis.com/auth/drive.file'];

interface AccountState {
  account: Account | null;
  ready: boolean;
  set: (a: Account | null) => void;
}

export const useAccountStore = create<AccountState>((set) => ({
  account: null,
  ready: false,
  set: (account) => set({ account, ready: true }),
}));

let configured = false;

// True when this build has Google client ids.
export function googleConfigured(): boolean {
  return !!process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID;
}

// Configures Google Sign-In once (no-op without client ids).
export function configureSignIn(): void {
  if (configured || !googleConfigured()) return;
  try {
    GoogleSignin.configure({
      webClientId: process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID,
      iosClientId: process.env.EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID,
      scopes: DRIVE_SCOPES,
    });
    configured = true;
  } catch (e) {
    console.warn('[account] google configure failed', e);
  }
}

// Parses a stored account (null when missing or malformed).
export function parseAccount(raw: string | null): Account | null {
  if (!raw) return null;
  try {
    const v = JSON.parse(raw) as Partial<Account>;
    if ((v.provider === 'google' || v.provider === 'apple') && typeof v.id === 'string' && v.id) {
      return { provider: v.provider, id: v.id, email: v.email ?? null, name: v.name ?? null };
    }
  } catch {
    // fall through
  }
  return null;
}

// Loads the saved account into the store (startup).
export async function loadAccount(): Promise<Account | null> {
  const a = parseAccount(await getMeta(ACCOUNT_KEY));
  useAccountStore.getState().set(a);
  if (a?.provider === 'google') {
    configureSignIn();
    GoogleSignin.signInSilently().catch(() => undefined);
  }
  return a;
}

async function save(a: Account): Promise<Account> {
  await setMeta(ACCOUNT_KEY, JSON.stringify(a));
  useAccountStore.getState().set(a);
  await logInPurchases(a.id).catch(() => undefined);
  return a;
}

// Google sign-in sheet; null when cancelled or not configured.
export async function signInWithGoogle(): Promise<Account | null> {
  configureSignIn();
  if (!configured) return null;
  try {
    if (Platform.OS === 'android') await GoogleSignin.hasPlayServices({ showPlayServicesUpdateDialog: true });
    const r = await GoogleSignin.signIn();
    if (r.type !== 'success') return null;
    const u = r.data.user;
    return save({ provider: 'google', id: `google:${u.id}`, email: u.email, name: u.name });
  } catch (e) {
    console.warn('[account] google sign-in failed', e);
    return null;
  }
}

// True when Sign in with Apple can be shown (iOS 13+).
export async function appleAvailable(): Promise<boolean> {
  return Platform.OS === 'ios' && AppleAuthentication.isAvailableAsync().catch(() => false);
}

// Apple sign-in sheet; null when cancelled.
export async function signInWithApple(): Promise<Account | null> {
  try {
    const c = await AppleAuthentication.signInAsync({
      requestedScopes: [AppleAuthentication.AppleAuthenticationScope.EMAIL, AppleAuthentication.AppleAuthenticationScope.FULL_NAME],
    });
    const prev = parseAccount(await getMeta(ACCOUNT_KEY));
    const name = c.fullName?.givenName ?? (prev?.provider === 'apple' ? prev.name : null);
    return save({ provider: 'apple', id: `apple:${c.user}`, email: c.email ?? (prev?.provider === 'apple' ? prev.email : null), name });
  } catch (e) {
    console.warn('[account] apple sign-in cancelled or failed', e);
    return null;
  }
}

// Google access token for Drive calls (refreshed by the SDK); null when not signed in with Google.
export async function googleAccessToken(): Promise<string | null> {
  const a = useAccountStore.getState().account;
  if (a?.provider !== 'google') return null;
  configureSignIn();
  try {
    if (!GoogleSignin.hasPreviousSignIn()) return null;
    if (!GoogleSignin.getCurrentUser()) await GoogleSignin.signInSilently();
    return (await GoogleSignin.getTokens()).accessToken;
  } catch (e) {
    console.warn('[account] token failed', e);
    return null;
  }
}

// Asks the parent to sign in again with the same account (PIN reset). True when it matches.
export async function confirmSameAccount(): Promise<boolean> {
  const a = useAccountStore.getState().account;
  if (!a) return false;
  const again = a.provider === 'google' ? await signInWithGoogle() : await signInWithApple();
  return again?.id === a.id;
}

// Signs out; `revoke` also removes the app's Google access (delete-all).
export async function signOutAccount(revoke = false): Promise<void> {
  const a = useAccountStore.getState().account;
  if (a?.provider === 'google' && configured) {
    if (revoke) await GoogleSignin.revokeAccess().catch(() => undefined);
    await GoogleSignin.signOut().catch(() => undefined);
  }
  await deleteMeta(ACCOUNT_KEY);
  useAccountStore.getState().set(null);
}

// Current account for screens.
export function useAccount(): { account: Account | null; ready: boolean } {
  const account = useAccountStore((s) => s.account);
  const ready = useAccountStore((s) => s.ready);
  return { account, ready };
}
