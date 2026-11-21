// Pixel Art (Draw): tap or drag across a grid to fill squares; eraser and clear.
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';

import { IconButton } from '@/components/kid/IconButton';
import { EraserIcon } from '@/components/kid/icons/EraserIcon';
import { TrashIcon } from '@/components/kid/icons/TrashIcon';
import { paintHex, type PaintKey } from '@/games/mini/palette';
import { cellAt, gridSize, paintCell } from '@/games/mini/pixels';
import { playSound } from '@/services/audio';
import { border, colors, radius } from '@/theme/tokens';
import { useLayout } from '@/theme/useLayout';

import { ColorSwatches } from './ColorSwatches';
import { MiniShell } from './MiniShell';

// Pixel Art screen.
export function PixelArtScreen() {
  const { ageMode, width, height, isTablet } = useLayout();
  const n = gridSize(ageMode);
  const [cells, setCells] = useState<(string | null)[]>(() => Array<string | null>(n * n).fill(null));
  const [paint, setPaint] = useState<PaintKey>('sky');
  const [erase, setErase] = useState(false);
  const board = Math.floor(Math.min(width - 32, height - (isTablet ? 280 : 300)));

  const at = (x: number, y: number) => {
    const i = cellAt(x, y, board, n);
    if (i === null) return;
    setCells((c) => paintCell(c, i, erase ? null : paintHex(paint)));
  };
  const pan = Gesture.Pan()
    .runOnJS(true)
    .minDistance(0)
    .onBegin((e) => {
      playSound('tap', 0.4);
      at(e.x, e.y);
    })
    .onUpdate((e) => at(e.x, e.y));

  return (
    <MiniShell
      voiceKey="intro_pixel"
      left={
        <View style={styles.tools}>
          <IconButton icon={<EraserIcon />} accessibilityLabel={erase ? 'Paint' : 'Eraser'} onPress={() => setErase((v) => !v)} />
          <IconButton icon={<TrashIcon />} accessibilityLabel="Clear" onPress={() => setCells(Array<string | null>(n * n).fill(null))} />
        </View>
      }
    >
      <View style={styles.center}>
        <GestureDetector gesture={pan}>
          <View style={[styles.board, { width: board, height: board }]} accessibilityLabel="Pixel board">
            {cells.map((c, i) => (
              <View key={i} style={{ width: board / n, height: board / n, backgroundColor: c ?? colors.surface, borderWidth: 0.5, borderColor: colors.borderSoft }} />
            ))}
          </View>
        </GestureDetector>
      </View>
      <ColorSwatches
        selected={paint}
        onSelect={(k) => {
          setPaint(k);
          setErase(false);
        }}
      />
    </MiniShell>
  );
}

const styles = StyleSheet.create({
  tools: { flexDirection: 'row', gap: 8 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  board: { flexDirection: 'row', flexWrap: 'wrap', borderRadius: radius.panel, overflow: 'hidden', borderWidth: border.thick, borderColor: colors.ink, backgroundColor: colors.surface },
});
