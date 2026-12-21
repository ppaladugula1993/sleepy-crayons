// "Forgot PIN?": a parent who signed in can prove it by signing in again with the same account, then set a new PIN.
import { router } from 'expo-router';

import { confirmSameAccount, useAccountStore } from '@/services/account';
import { useParentStore } from '@/state/parentStore';

type AlertFn = (title: string, message?: string) => void;

// Re-checks the parent account and opens the new-PIN screen, or explains the reinstall route.
export async function forgotPin(alert: AlertFn): Promise<void> {
  if (useAccountStore.getState().account) {
    if (await confirmSameAccount()) {
      useParentStore.getState().unlock();
      router.push('/parent/reset-pin');
    } else alert('That was a different account', 'Sign in with the account you used for this app.');
    return;
  }
  alert('Reset your PIN', 'Without a parent account the only way to reset the PIN is to delete and reinstall the app. Art that is not backed up will be lost.');
}
