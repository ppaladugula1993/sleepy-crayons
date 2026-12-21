// Parent zone → Account (A5): sign in with Google or Apple / sign out, restore a backup, change PIN, delete all data.
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Alert, Linking, StyleSheet, Text } from 'react-native';

import { ParentButton } from '@/components/parent/ParentButton';
import { ParentCard } from '@/components/parent/ParentCard';
import { ParentScreen } from '@/components/parent/ParentScreen';
import { SettingRow } from '@/components/parent/SettingRow';
import { PRIVACY_URL, SUPPORT_URL } from '@/content/links';
import { appleAvailable, googleConfigured, signInWithApple, signInWithGoogle, signOutAccount, useAccount } from '@/services/account';
import { restoreBackup } from '@/services/backup';
import { deleteAllData } from '@/services/deleteAll';
import { colors, fonts, fontSize } from '@/theme/tokens';

// Account screen.
export function AccountScreen() {
  const { account, ready } = useAccount();
  const [apple, setApple] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    appleAvailable().then(setApple).catch(() => undefined);
  }, []);

  const restore = async () => {
    setBusy(true);
    try {
      const n = await restoreBackup();
      Alert.alert(n > 0 ? 'Restored' : 'Nothing to restore', n > 0 ? `${n} drawings and your kids' profiles are back.` : 'No backup was found in this Google account.');
    } catch {
      Alert.alert('Could not restore', 'Check the internet connection and try again.');
    } finally {
      setBusy(false);
    }
  };

  const confirmDelete = () =>
    Alert.alert('Delete all data?', 'This deletes every drawing, kid profile and setting on this device and, if you use Google backup, the backup and Family Gallery in your Google Drive. This cannot be undone.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete everything',
        style: 'destructive',
        onPress: () =>
          void deleteAllData().then((ok) => {
            if (ok) router.replace('/onboarding/welcome');
            else Alert.alert('Could not delete the Google Drive copy', 'Check the internet connection and try again.');
          }),
      },
    ]);

  const who = account ? (account.email ?? account.name ?? (account.provider === 'apple' ? 'Apple account' : 'Google account')) : '';
  return (
    <ParentScreen title="Account">
      <ParentCard title="Parent account">
        {!ready ? null : account ? (
          <>
            <Text style={styles.value}>{`Signed in with ${account.provider === 'google' ? 'Google' : 'Apple'}: ${who}`}</Text>
            {account.provider === 'google' ? <ParentButton label="Restore from Google Drive" variant="secondary" disabled={busy} onPress={() => void restore()} /> : null}
            {account.provider === 'apple' ? <Text style={styles.note}>Backup and the Family Gallery use Google Drive. Sign in with Google to use them.</Text> : null}
            <ParentButton label="Sign out" variant="secondary" onPress={() => void signOutAccount()} />
          </>
        ) : (
          <>
            <Text style={styles.note}>Optional. Backs up art to your own Google Drive, shares a Family Gallery and keeps purchases on a new device. We never see your password.</Text>
            {googleConfigured() ? <ParentButton label="Sign in with Google" onPress={() => void signInWithGoogle()} /> : <Text style={styles.note}>Google sign-in is not set up in this build.</Text>}
            {apple ? <ParentButton label="Sign in with Apple" variant="secondary" onPress={() => void signInWithApple()} /> : null}
          </>
        )}
      </ParentCard>
      <ParentCard>
        <SettingRow label="Change PIN" value="" onPress={() => router.push('/parent/reset-pin')} />
        <SettingRow label="Privacy policy" value="" onPress={() => void Linking.openURL(PRIVACY_URL)} />
        <SettingRow label="Help & support" value="" onPress={() => void Linking.openURL(SUPPORT_URL)} last />
      </ParentCard>
      <ParentButton label="Delete all data" variant="secondary" onPress={confirmDelete} />
    </ParentScreen>
  );
}

const styles = StyleSheet.create({
  note: { fontFamily: fonts.body, fontSize: fontSize.label, color: colors.inkMuted },
  value: { fontFamily: fonts.bodyHeavy, fontSize: fontSize.body, color: colors.ink },
});
