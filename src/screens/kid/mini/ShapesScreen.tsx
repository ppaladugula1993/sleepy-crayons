// Shape Builder (Learn): tap a shape to add it, drag shapes to build a picture; names are spoken.
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import { IconButton } from '@/components/kid/IconButton';
import { TrashIcon } from '@/components/kid/icons/TrashIcon';
import { paintHex, PAINT_NAMES, type PaintKey } from '@/games/mini/palette';
import { SHAPES } from '@/games/mini/shapes';
import { playSound } from '@/services/audio';
import { sayText } from '@/services/voice';
import { border, colors, radius, space } from '@/theme/tokens';

import { ColorSwatches } from './ColorSwatches';
import { MiniShell } from './MiniShell';
import { PlacedShape } from './PlacedShape';

const MAX_SHAPES = 40;

interface Placed {
  id: number;
  d: string;
  color: string;
  x: number;
  y: number;
}

// Shape Builder screen.
export function ShapesScreen() {
  const [paint, setPaint] = useState<PaintKey>('sun');
  const [placed, setPlaced] = useState<Placed[]>([]);
  const [box, setBox] = useState({ w: 0, h: 0 });
  const size = 110;

  const add = (d: string, name: string) => {
    playSound('hop');
    sayText(`${PAINT_NAMES[paint]} ${name}`);
    setPlaced((p) => {
      const id = (p[p.length - 1]?.id ?? 0) + 1;
      const off = (id % 6) * 18;
      return [...p.slice(-(MAX_SHAPES - 1)), { id, d, color: paintHex(paint), x: box.w / 2 - size / 2 + off - 45, y: box.h / 2 - size / 2 + off - 45 }];
    });
  };

  return (
    <MiniShell voiceKey="intro_shapes" left={<IconButton icon={<TrashIcon />} accessibilityLabel="Clear" onPress={() => setPlaced([])} />}>
      <View style={styles.board} onLayout={(e) => setBox({ w: e.nativeEvent.layout.width, h: e.nativeEvent.layout.height })}>
        {placed.map((p) => (
          <PlacedShape key={p.id} d={p.d} color={p.color} x={p.x} y={p.y} size={size} />
        ))}
      </View>
      <ScrollView horizontal contentContainerStyle={styles.tray} showsHorizontalScrollIndicator={false}>
        {SHAPES.map((s) => (
          <Pressable key={s.kind} accessibilityRole="button" accessibilityLabel={s.name} onPress={() => add(s.d, s.name)} style={styles.trayItem}>
            <Svg width={56} height={56} viewBox="0 0 100 100">
              <Path d={s.d} fill={paintHex(paint)} stroke={colors.ink} strokeWidth={6} strokeLinejoin="round" />
            </Svg>
          </Pressable>
        ))}
      </ScrollView>
      <ColorSwatches selected={paint} onSelect={setPaint} />
    </MiniShell>
  );
}

const styles = StyleSheet.create({
  board: { flex: 1, backgroundColor: colors.surface, borderRadius: radius.panel, borderWidth: border.thick, borderColor: colors.borderSoft, overflow: 'hidden' },
  tray: { gap: space.sm, paddingHorizontal: space.sm },
  trayItem: { width: 72, height: 72, borderRadius: radius.panel, backgroundColor: colors.surface, borderWidth: border.normal, borderColor: colors.borderSoft, alignItems: 'center', justifyContent: 'center' },
});
