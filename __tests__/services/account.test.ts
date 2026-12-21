// Google / Apple parent account, Drive helpers, backup snapshot, delete-all.
import { setDbForTesting } from '@/db/database';
import { createKid, listKids } from '@/db/repositories/kidRepo';
import { getMeta, setMeta } from '@/db/repositories/metaRepo';
import { offsetFromDateHeader } from '@/lock/serverTime';
import { ACCOUNT_KEY, parseAccount, signInWithApple, signInWithGoogle, signOutAccount, useAccountStore } from '@/services/account';
import { artFileName, parseSnapshot } from '@/services/backup';
import { deleteAllData } from '@/services/deleteAll';
import { multipartBody, nameQuery } from '@/services/drive';
import { logInPurchases } from '@/services/purchases';
import { hasPin, setPin } from '@/services/pinService';

import { secureStoreData } from '../helpers/mockNative';
import { createTestDb } from '../helpers/nodeDb';

jest.mock('expo-secure-store', () => jest.requireActual('../helpers/mockNative').secureStoreMock);
jest.mock('expo-crypto', () => jest.requireActual('../helpers/mockNative').cryptoMock);
jest.mock('@/lock/lockRuntime', () => ({ lockController: { stop: jest.fn(async () => undefined) } }));
jest.mock('@/services/purchases', () => ({ logInPurchases: jest.fn(async () => undefined) }));
const mockDriveDeleted: string[] = [];
jest.mock('@/services/drive', () => ({
  ...jest.requireActual('@/services/drive'),
  listFiles: jest.fn(async () => [{ id: 'f1', name: 'snapshot.json' }]),
  deleteFile: jest.fn(async (id: string) => {
    mockDriveDeleted.push(id);
  }),
}));

describe('parent account', () => {
  beforeEach(async () => {
    setDbForTesting(await createTestDb());
    process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID = 'web-id';
    useAccountStore.getState().set(null);
  });

  it('signs in with Google, stores the account and links purchases', async () => {
    const a = await signInWithGoogle();
    expect(a).toEqual({ provider: 'google', id: 'google:g1', email: 'parent@example.com', name: 'Pat' });
    expect(parseAccount(await getMeta(ACCOUNT_KEY))).toEqual(a);
    expect(logInPurchases).toHaveBeenCalledWith('google:g1');
    expect(useAccountStore.getState().account?.id).toBe('google:g1');
  });

  it('signs in with Apple and signs out', async () => {
    const a = await signInWithApple();
    expect(a?.id).toBe('apple:a1');
    await signOutAccount();
    expect(await getMeta(ACCOUNT_KEY)).toBeNull();
    expect(useAccountStore.getState().account).toBeNull();
  });

  it('rejects malformed stored accounts', () => {
    expect(parseAccount('{"provider":"x","id":"1"}')).toBeNull();
    expect(parseAccount('not json')).toBeNull();
    expect(parseAccount(null)).toBeNull();
  });
});

describe('drive + backup helpers', () => {
  it('escapes names in queries', () => {
    expect(nameQuery("Mia's art", 'appDataFolder')).toBe("name = 'Mia\\'s art' and 'appDataFolder' in parents and trashed = false");
  });
  it('builds a multipart upload body', () => {
    const b = multipartBody('xx', { name: 'a.png' }, 'image/png', 'QUJD');
    expect(b).toContain('--xx\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n{"name":"a.png"}');
    expect(b).toContain('Content-Transfer-Encoding: base64\r\n\r\nQUJD\r\n--xx--');
  });
  it('accepts only our snapshot shape', () => {
    expect(parseSnapshot('{"version":1,"savedAt":1,"kid_profile":[],"time_rule":[],"usage_day":[],"artwork":[]}')).not.toBeNull();
    expect(parseSnapshot('{"version":2}')).toBeNull();
    expect(parseSnapshot('nope')).toBeNull();
    expect(artFileName('a1')).toBe('art_a1.png');
  });
  it('turns an HTTP Date header into a clock offset', () => {
    const now = Date.UTC(2026, 0, 1, 12);
    expect(offsetFromDateHeader(new Date(now + 3_600_000).toUTCString(), now, now)).toBe(3_600_500);
    expect(offsetFromDateHeader(null, now, now)).toBeNull();
  });
});

describe('deleteAllData', () => {
  it('wipes local data and the PIN when signed out', async () => {
    secureStoreData.clear();
    setDbForTesting(await createTestDb());
    useAccountStore.getState().set(null);
    await createKid({ nickname: 'Del', avatarId: 'fox', ageMode: 'big' });
    await setMeta('onboarding_done', '1');
    await setPin('1234');
    expect(await deleteAllData()).toBe(true);
    expect(await listKids()).toHaveLength(0);
    expect(await getMeta('onboarding_done')).toBeNull();
    expect(await hasPin()).toBe(false);
  });
  it('also deletes the Google Drive backup when signed in with Google', async () => {
    setDbForTesting(await createTestDb());
    mockDriveDeleted.length = 0;
    useAccountStore.getState().set({ provider: 'google', id: 'google:g1', email: null, name: null });
    expect(await deleteAllData()).toBe(true);
    expect(mockDriveDeleted).toContain('f1');
    expect(useAccountStore.getState().account).toBeNull();
  });
});
