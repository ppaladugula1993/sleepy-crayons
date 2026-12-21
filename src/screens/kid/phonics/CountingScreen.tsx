// Count With Me (Learn shelf): count the pictures, tap the right number. Little 1–5, Big 1–10.
import { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { PressableScale } from '@/components/kid/PressableScale';
import { StarRow } from '@/components/kid/StarRow';
import { COUNT_ITEMS } from '@/content/phonics';
import { countRound } from '@/games/phonics/rounds';
import { playSound } from '@/services/audio';
import { sayText } from '@/services/voice';
import { border, colors, fonts, radius, space } from '@/theme/tokens';
import { useLayout } from '@/theme/useLayout';

import { MiniShell } from '../mini/MiniShell';

// Counting screen.
export function CountingScreen() {
  const { ageMode, isTablet } = useLayout();
  const max = ageMode === 'little' ? 5 : 10;
  const [round, setRound] = useState(() => countRound(Math.random, max, COUNT_ITEMS));
  const [wrong, setWrong] = useState<number | null>(null);
  const [stars, setStars] = useState(0);

  useEffect(() => {
    sayText('How many can you count?');
  }, [round]);

  const pick = (n: number) => {
    if (n !== round.count) {
      setWrong(n);
      playSound('wiggle', 0.5);
      sayText('Let’s count again!');
      return;
    }
    playSound('star');
    sayText(`${Array.from({ length: n }, (_, i) => i + 1).join(', ')}! ${n}!`);
    setStars((s) => (s + 1) % 6);
    setWrong(null);
    setTimeout(() => setRound(countRound(Math.random, max, COUNT_ITEMS)), 1800 + n * 250);
  };

  const size = isTablet ? 64 : 44;
  return (
    <MiniShell voiceKey="intro_counting">
      <View style={styles.top}>
        <StarRow count={stars} size={22} />
      </View>
      <View style={styles.items}>
        {Array.from({ length: round.count }, (_, i) => (
          <Text key={i} style={{ fontSize: size }}>
            {round.item}
          </Text>
        ))}
      </View>
      <View style={styles.row}>
        {round.choices.map((n) => (
          <PressableScale key={n} accessibilityLabel={String(n)} onPress={() => pick(n)} style={[styles.num, wrong === n && styles.wrong]}>
            <Text style={styles.numText}>{n}</Text>
          </PressableScale>
        ))}
      </View>
    </MiniShell>
  );
}

const styles = StyleSheet.create({
  top: { alignItems: 'center' },
  items: { flex: 1, flexDirection: 'row', flexWrap: 'wrap', alignContent: 'center', justifyContent: 'center', gap: space.md, backgroundColor: colors.surface, borderRadius: radius.panel, borderWidth: border.thick, borderColor: colors.borderSoft, padding: space.lg },
  row: { flexDirection: 'row', justifyContent: 'center', gap: space.lg },
  num: { width: 96, height: 96, borderRadius: radius.round, backgroundColor: colors.tint.sun.fill, borderWidth: border.thick, borderColor: colors.sun, alignItems: 'center', justifyContent: 'center' },
  wrong: { backgroundColor: colors.tint.tomato.fill, borderColor: colors.tint.tomato.border },
  numText: { fontFamily: fonts.display, fontSize: 48, color: colors.ink },
});
