// Color Pop (Learn): the mascot asks for a color; pop those bubbles. Wrong colors just wiggle.
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { makeRound, popPrompt, targetsLeft, type Bubble } from '@/games/mini/colorPop';
import { paintHex, type PaintKey } from '@/games/mini/palette';
import { playSound } from '@/services/audio';
import { sayText } from '@/services/voice';
import { border, colors, fonts, fontSize, radius } from '@/theme/tokens';
import { useLayout } from '@/theme/useLayout';

import { MiniShell } from './MiniShell';

// Color Pop screen.
export function ColorPopScreen() {
  const { ageMode } = useLayout();
  const [round, setRound] = useState<{ target: PaintKey; bubbles: Bubble[] }>(() => makeRound(ageMode, Math.random));
  const [box, setBox] = useState({ w: 0, h: 0 });

  useEffect(() => {
    sayText(popPrompt(round.target));
  }, [round.target, round.bubbles.length]);

  const pop = (b: Bubble) => {
    if (b.popped) return;
    if (b.color !== round.target) {
      playSound('wiggle', 0.5);
      return;
    }
    playSound('bubble');
    const bubbles = round.bubbles.map((x) => (x.id === b.id ? { ...x, popped: true } : x));
    if (targetsLeft(bubbles, round.target) === 0) {
      playSound('cheer');
      setTimeout(() => setRound(makeRound(ageMode, Math.random)), 1200);
    }
    setRound({ ...round, bubbles });
  };

  const short = Math.min(box.w, box.h);
  return (
    <MiniShell voiceKey="intro_colorpop">
      <View style={styles.ask}>
        <View style={[styles.swatch, { backgroundColor: paintHex(round.target) }]} />
        <Text style={styles.askText}>{popPrompt(round.target)}</Text>
      </View>
      <View style={styles.field} onLayout={(e) => setBox({ w: e.nativeEvent.layout.width, h: e.nativeEvent.layout.height })}>
        {box.w > 0
          ? round.bubbles.map((b) => {
              const d = Math.max(64, b.r * short * 2);
              return b.popped ? null : (
                <Pressable
                  key={b.id}
                  accessibilityRole="button"
                  accessibilityLabel="Bubble"
                  onPress={() => pop(b)}
                  style={[styles.bubble, { width: d, height: d, left: b.x * box.w - d / 2, top: b.y * box.h - d / 2, backgroundColor: paintHex(b.color) }]}
                />
              );
            })
          : null}
      </View>
    </MiniShell>
  );
}

const styles = StyleSheet.create({
  ask: { flexDirection: 'row', alignItems: 'center', gap: 12, alignSelf: 'center' },
  swatch: { width: 44, height: 44, borderRadius: radius.round, borderWidth: border.normal, borderColor: colors.ink },
  askText: { fontFamily: fonts.display, fontSize: fontSize.title, color: colors.ink },
  field: { flex: 1 },
  bubble: { position: 'absolute', borderRadius: radius.round, borderWidth: border.normal, borderColor: colors.ink, opacity: 0.9 },
});
