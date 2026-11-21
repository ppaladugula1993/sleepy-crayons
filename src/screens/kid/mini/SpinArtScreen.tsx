// Spin Art (Draw): a spinning paper; touch it to drip paint and make swirly patterns.
import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Svg, { Circle, G } from 'react-native-svg';

import { IconButton } from '@/components/kid/IconButton';
import { SpeedIcon } from '@/components/kid/icons/SpeedIcon';
import { TrashIcon } from '@/components/kid/icons/TrashIcon';
import { paintHex, type PaintKey } from '@/games/mini/palette';
import { playSound } from '@/services/audio';
import { border, colors } from '@/theme/tokens';
import { useLayout } from '@/theme/useLayout';

import { ColorSwatches } from './ColorSwatches';
import { MiniShell } from './MiniShell';

const MAX_DROPS = 1500;
const SPEEDS = [3, 6, 10];

interface Drop {
  x: number; // disk coords, centered
  y: number;
  r: number;
  color: string;
}

// Spin Art screen.
export function SpinArtScreen() {
  const { width, height } = useLayout();
  const disk = Math.floor(Math.min(width - 40, height - 300));
  const [angle, setAngle] = useState(0);
  const [drops, setDrops] = useState<Drop[]>([]);
  const [paint, setPaint] = useState<PaintKey>('pink');
  const [speed, setSpeed] = useState(1);

  useEffect(() => {
    const t = setInterval(() => {
      setAngle((a) => (a + SPEEDS[speed]) % 360);
    }, 33);
    return () => clearInterval(t);
  }, [speed]);

  // Screen point → unrotated disk point.
  const drip = (px: number, py: number) => {
    const cx = px - disk / 2;
    const cy = py - disk / 2;
    if (cx * cx + cy * cy > (disk / 2) * (disk / 2)) return;
    const a = (-angle * Math.PI) / 180;
    const x = cx * Math.cos(a) - cy * Math.sin(a);
    const y = cx * Math.sin(a) + cy * Math.cos(a);
    setDrops((d) => [...d.slice(-(MAX_DROPS - 1)), { x, y, r: 7 + Math.random() * 5, color: paintHex(paint) }]);
  };
  const pan = Gesture.Pan()
    .runOnJS(true)
    .minDistance(0)
    .onBegin((e) => {
      playSound('splash', 0.3);
      drip(e.x, e.y);
    })
    .onUpdate((e) => drip(e.x, e.y));

  return (
    <MiniShell
      voiceKey="intro_spin"
      left={
        <View style={styles.tools}>
          <IconButton icon={<SpeedIcon speed={([2, 4, 8] as const)[speed]} />} accessibilityLabel="Faster" onPress={() => setSpeed((s) => (s + 1) % SPEEDS.length)} />
          <IconButton icon={<TrashIcon />} accessibilityLabel="New paper" onPress={() => setDrops([])} />
        </View>
      }
    >
      <View style={styles.center}>
        <GestureDetector gesture={pan}>
          <View style={{ width: disk, height: disk }} accessibilityLabel="Spinning paper">
            <Svg width={disk} height={disk}>
              <G rotation={angle} origin={`${disk / 2}, ${disk / 2}`}>
                <Circle cx={disk / 2} cy={disk / 2} r={disk / 2 - 3} fill={colors.surface} stroke={colors.ink} strokeWidth={border.thick} />
                {drops.map((d, i) => (
                  <Circle key={i} cx={disk / 2 + d.x} cy={disk / 2 + d.y} r={d.r} fill={d.color} />
                ))}
                <Circle cx={disk / 2} cy={disk / 2} r={10} fill={colors.ink} />
              </G>
            </Svg>
          </View>
        </GestureDetector>
      </View>
      <ColorSwatches selected={paint} onSelect={setPaint} />
    </MiniShell>
  );
}

const styles = StyleSheet.create({
  tools: { flexDirection: 'row', gap: 8 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
});
