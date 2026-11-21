// Splat Paint (Play): tap anywhere for a big colorful paint splat; clear for a fresh wall.
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Svg, { Circle, G } from 'react-native-svg';

import { IconButton } from '@/components/kid/IconButton';
import { TrashIcon } from '@/components/kid/icons/TrashIcon';
import { paintHex, type PaintKey } from '@/games/mini/palette';
import { playSound } from '@/services/audio';
import { border, colors, radius } from '@/theme/tokens';

import { MiniShell } from './MiniShell';

const SPLAT_COLORS: PaintKey[] = ['tomato', 'orange', 'sun', 'leaf', 'sky', 'grape', 'pink'];
const MAX_SPLATS = 120;

interface Splat {
  id: number;
  x: number;
  y: number;
  r: number;
  color: string;
  drops: { dx: number; dy: number; r: number }[];
}

// One random splat at x,y.
function makeSplat(id: number, x: number, y: number): Splat {
  const r = 26 + Math.random() * 30;
  const drops = Array.from({ length: 7 }, () => {
    const a = Math.random() * Math.PI * 2;
    const d = r * (1 + Math.random() * 0.9);
    return { dx: Math.cos(a) * d, dy: Math.sin(a) * d, r: 4 + Math.random() * 10 };
  });
  return { id, x, y, r, color: paintHex(SPLAT_COLORS[Math.floor(Math.random() * SPLAT_COLORS.length)]), drops };
}

// Splat Paint screen.
export function SplatScreen() {
  const [splats, setSplats] = useState<Splat[]>([]);
  const tap = Gesture.Tap()
    .runOnJS(true)
    .maxDuration(10_000)
    .onEnd((e) => {
      playSound('splash', 0.6);
      setSplats((s) => [...s.slice(-(MAX_SPLATS - 1)), makeSplat((s[s.length - 1]?.id ?? 0) + 1, e.x, e.y)]);
    });

  return (
    <MiniShell voiceKey="intro_splat" left={<IconButton icon={<TrashIcon />} accessibilityLabel="Clear" onPress={() => setSplats([])} />}>
      <GestureDetector gesture={tap}>
        <View style={styles.wall} accessibilityLabel="Paint wall">
          <Svg width="100%" height="100%">
            {splats.map((s) => (
              <G key={s.id}>
                <Circle cx={s.x} cy={s.y} r={s.r} fill={s.color} />
                {s.drops.map((d, i) => (
                  <Circle key={i} cx={s.x + d.dx} cy={s.y + d.dy} r={d.r} fill={s.color} />
                ))}
              </G>
            ))}
          </Svg>
        </View>
      </GestureDetector>
    </MiniShell>
  );
}

const styles = StyleSheet.create({
  wall: { flex: 1, backgroundColor: colors.surface, borderRadius: radius.panel, borderWidth: border.thick, borderColor: colors.borderSoft, overflow: 'hidden' },
});
