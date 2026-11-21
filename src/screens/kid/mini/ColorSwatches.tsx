// Row of big color dots for the mini games.
import { StyleSheet, View } from 'react-native';

import { ColorDot } from '@/components/kid/ColorDot';
import type { PaintKey } from '@/games/mini/palette';
import { drawingPalette, space } from '@/theme/tokens';

// Pick one paint.
export function ColorSwatches({ selected, onSelect }: { selected: PaintKey; onSelect: (k: PaintKey) => void }) {
  return (
    <View style={styles.row}>
      {drawingPalette.map((k) => (
        <ColorDot key={k} color={k} selected={k === selected} onPress={() => onSelect(k)} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm, justifyContent: 'center' },
});
