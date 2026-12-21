// Word Builder (ABC shelf): see a picture, tap its letters in order; each letter says its sound, then the word is blended.
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { IconButton } from '@/components/kid/IconButton';
import { ArrowRightIcon } from '@/components/kid/icons/ArrowRightIcon';
import { PressableScale } from '@/components/kid/PressableScale';
import { getLetter } from '@/content/phonics';
import { blendText, buildRound, placeTile } from '@/games/phonics/rounds';
import { playSound } from '@/services/audio';
import { sayText } from '@/services/voice';
import { border, colors, fonts, fontSize, radius, space } from '@/theme/tokens';
import { useLayout } from '@/theme/useLayout';

import { MiniShell } from '../mini/MiniShell';

// Word Builder screen.
export function WordBuilderScreen() {
  const { isTablet } = useLayout();
  const [round, setRound] = useState(() => buildRound(Math.random));
  const [placed, setPlaced] = useState(0);
  const [used, setUsed] = useState<number[]>([]);
  const word = round.word.word;
  const done = placed >= word.length;
  const box = isTablet ? 110 : 80;

  const next = () => {
    setRound(buildRound(Math.random));
    setPlaced(0);
    setUsed([]);
  };
  const tap = (i: number) => {
    if (done || used.includes(i)) return;
    const t = round.tiles[i];
    const p = placeTile(word, placed, t);
    if (p === placed) {
      playSound('wiggle', 0.4);
      sayText(getLetter(t)?.sound ?? t);
      return;
    }
    playSound('tap');
    setUsed([...used, i]);
    setPlaced(p);
    if (p >= word.length) {
      playSound('cheer');
      sayText(blendText(word));
    } else sayText(getLetter(t)?.sound ?? t);
  };

  return (
    <MiniShell voiceKey="intro_builder" left={<IconButton icon={<ArrowRightIcon />} accessibilityLabel="Next word" onPress={next} />}>
      <View style={styles.center}>
        <PressableScale accessibilityLabel={`Hear ${word}`} onPress={() => sayText(word)} style={styles.pic}>
          <Text style={{ fontSize: isTablet ? 140 : 100 }}>{round.word.emoji}</Text>
        </PressableScale>
        <View style={styles.row}>
          {word.split('').map((ch, i) => (
            <View key={i} style={[styles.slot, { width: box, height: box }, i < placed && styles.slotDone]}>
              <Text style={[styles.letter, { fontSize: box * 0.55 }]}>{i < placed ? ch : ''}</Text>
            </View>
          ))}
        </View>
        <View style={styles.row}>
          {round.tiles.map((t, i) => (
            <PressableScale key={i} accessibilityLabel={`Letter ${t}`} onPress={() => tap(i)} style={[styles.tile, { width: box, height: box }, used.includes(i) && styles.tileUsed]}>
              <Text style={[styles.letter, { fontSize: box * 0.55 }]}>{t}</Text>
            </PressableScale>
          ))}
        </View>
        {done ? (
          <PressableScale accessibilityLabel="Next word" onPress={next} style={styles.nextBtn}>
            <Text style={styles.nextText}>{`${word}! Next word`}</Text>
          </PressableScale>
        ) : null}
      </View>
    </MiniShell>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: space.xl },
  pic: { backgroundColor: colors.surface, borderRadius: radius.panel, borderWidth: border.thick, borderColor: colors.borderSoft, padding: space.lg },
  row: { flexDirection: 'row', gap: space.md },
  slot: { borderRadius: radius.panel, borderWidth: border.thick, borderStyle: 'dashed', borderColor: colors.borderNeutral, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.surface },
  slotDone: { borderStyle: 'solid', borderColor: colors.leaf, backgroundColor: colors.tint.leaf.fill },
  tile: { borderRadius: radius.panel, borderWidth: border.thick, borderColor: colors.sky, backgroundColor: colors.tint.sky.fill, alignItems: 'center', justifyContent: 'center' },
  tileUsed: { opacity: 0.25 },
  letter: { fontFamily: fonts.display, color: colors.ink },
  nextBtn: { backgroundColor: colors.leaf, borderRadius: radius.pill, paddingHorizontal: space.xl, paddingVertical: space.md },
  nextText: { fontFamily: fonts.display, fontSize: fontSize.title, color: colors.white },
});
