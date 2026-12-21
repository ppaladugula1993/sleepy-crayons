// Big tappable picture card (emoji + optional word) for the phonics games.
import { StyleSheet, Text } from 'react-native';

import { PressableScale } from '@/components/kid/PressableScale';
import { border, colors, fonts, fontSize, radius } from '@/theme/tokens';

export interface PictureCardProps {
  emoji: string;
  word?: string;
  size: number;
  state?: 'idle' | 'right' | 'wrong';
  onPress: () => void;
}

// Emoji picture on a white card; green when right, soft red when wrong.
export function PictureCard({ emoji, word, size, state = 'idle', onPress }: PictureCardProps) {
  return (
    <PressableScale
      accessibilityLabel={word ?? emoji}
      onPress={onPress}
      style={[styles.card, { width: size, height: size + (word ? 36 : 0) }, state === 'right' && styles.right, state === 'wrong' && styles.wrong]}
    >
      <Text style={{ fontSize: size * 0.55 }}>{emoji}</Text>
      {word ? <Text style={styles.word}>{word}</Text> : null}
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: colors.surface, borderRadius: radius.panel, borderWidth: border.thick, borderColor: colors.borderSoft, alignItems: 'center', justifyContent: 'center' },
  right: { backgroundColor: colors.tint.leaf.fill, borderColor: colors.leaf },
  wrong: { backgroundColor: colors.tint.tomato.fill, borderColor: colors.tint.tomato.border },
  word: { fontFamily: fonts.display, fontSize: fontSize.body, color: colors.ink },
});
