// Frame for the quick mini games: kid header with "say it again", then the game area.
import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { IconButton } from '@/components/kid/IconButton';
import { SpeakerIcon } from '@/components/kid/icons/SpeakerIcon';
import { KidHeader } from '@/components/kid/KidHeader';
import { colors, space } from '@/theme/tokens';

import { useIntroVoice } from '../shared/useIntroVoice';

// Shell with the intro voice for `voiceKey`; `left` holds extra header buttons.
export function MiniShell({ voiceKey, left, children }: { voiceKey: string; left?: ReactNode; children: ReactNode }) {
  const replay = useIntroVoice(voiceKey);
  return (
    <SafeAreaView style={styles.screen} edges={['top', 'left', 'right', 'bottom']}>
      <KidHeader left={left} right={<IconButton icon={<SpeakerIcon />} accessibilityLabel="Say it again" onPress={replay} />} />
      <View style={styles.body}>{children}</View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bgKid },
  body: { flex: 1, padding: space.lg, gap: space.md },
});
