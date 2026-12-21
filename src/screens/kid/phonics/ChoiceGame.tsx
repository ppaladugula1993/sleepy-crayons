// Shared "hear the question, tap the right picture" game used by First Sounds and Rhyme Time.
import { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { IconButton } from '@/components/kid/IconButton';
import { SpeakerIcon } from '@/components/kid/icons/SpeakerIcon';
import { StarRow } from '@/components/kid/StarRow';
import type { ChoiceRound } from '@/games/phonics/rounds';
import { playSound } from '@/services/audio';
import { sayText } from '@/services/voice';
import { colors, fonts, fontSize, space } from '@/theme/tokens';
import { useLayout } from '@/theme/useLayout';

import { MiniShell } from '../mini/MiniShell';
import { PictureCard } from './PictureCard';

const ROUND_STARS = 5;

// Plays rounds from `makeRound`; `showWords` prints the word under each picture (Big mode).
export function ChoiceGame({ voiceKey, makeRound, banner }: { voiceKey: string; makeRound: (choices: number) => ChoiceRound; banner: (r: ChoiceRound) => string }) {
  const { ageMode, width, height, isTablet } = useLayout();
  const n = ageMode === 'little' ? 3 : 4;
  const [round, setRound] = useState<ChoiceRound>(() => makeRound(n));
  const [picked, setPicked] = useState<string | null>(null);
  const [stars, setStars] = useState(0);

  useEffect(() => {
    sayText(round.prompt);
  }, [round]);

  const tap = (word: string) => {
    if (picked === round.answer) return;
    setPicked(word);
    if (word !== round.answer) {
      playSound('wiggle', 0.5);
      sayText(`${word}. Try again!`);
      return;
    }
    playSound('star');
    sayText(`Yes! ${word}!`);
    const next = stars + 1;
    setStars(next >= ROUND_STARS ? 0 : next);
    if (next >= ROUND_STARS) playSound('cheer');
    setTimeout(() => {
      setPicked(null);
      setRound(makeRound(n));
    }, 1400);
  };

  const card = Math.floor(Math.min((width - 64 - space.lg * (n - 1)) / n, (height - (isTablet ? 300 : 340)) * 0.8, 240));
  return (
    <MiniShell voiceKey={voiceKey} left={<IconButton icon={<SpeakerIcon />} accessibilityLabel="Hear the question" onPress={() => sayText(round.prompt)} />}>
      <View style={styles.top}>
        <Text style={styles.banner}>{banner(round)}</Text>
        <StarRow count={stars} size={22} />
      </View>
      <View style={styles.row}>
        {round.choices.map((c) => (
          <PictureCard
            key={c.word}
            emoji={c.emoji}
            word={ageMode === 'big' ? c.word : undefined}
            size={card}
            state={picked === c.word ? (c.word === round.answer ? 'right' : 'wrong') : 'idle'}
            onPress={() => tap(c.word)}
          />
        ))}
      </View>
    </MiniShell>
  );
}

const styles = StyleSheet.create({
  top: { alignItems: 'center', gap: space.sm },
  banner: { fontFamily: fonts.display, fontSize: fontSize.title, color: colors.ink, textAlign: 'center' },
  row: { flex: 1, flexDirection: 'row', flexWrap: 'wrap', gap: space.lg, alignItems: 'center', justifyContent: 'center' },
});
