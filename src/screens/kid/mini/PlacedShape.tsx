// One shape on the Shape Builder board: drag to move, double tap to make it bigger.
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, { useAnimatedStyle, useSharedValue } from 'react-native-reanimated';
import Svg, { Path } from 'react-native-svg';

import { colors } from '@/theme/tokens';

export interface PlacedShapeProps {
  d: string;
  color: string;
  x: number;
  y: number;
  size: number;
}

// Draggable SVG shape.
export function PlacedShape({ d, color, x, y, size }: PlacedShapeProps) {
  const tx = useSharedValue(x);
  const ty = useSharedValue(y);
  const sx = useSharedValue(x);
  const sy = useSharedValue(y);
  const scale = useSharedValue(1);
  const pan = Gesture.Pan()
    .onStart(() => {
      sx.set(tx.get());
      sy.set(ty.get());
    })
    .onUpdate((e) => {
      tx.set(sx.get() + e.translationX);
      ty.set(sy.get() + e.translationY);
    });
  const grow = Gesture.Tap()
    .numberOfTaps(2)
    .onEnd(() => {
      scale.set(scale.get() >= 2 ? 0.6 : scale.get() + 0.35);
    });
  const style = useAnimatedStyle(() => ({ position: 'absolute', left: 0, top: 0, transform: [{ translateX: tx.get() }, { translateY: ty.get() }, { scale: scale.get() }] }));
  return (
    <GestureDetector gesture={Gesture.Simultaneous(pan, grow)}>
      <Animated.View style={style} accessibilityLabel="Shape">
        <Svg width={size} height={size} viewBox="0 0 100 100">
          <Path d={d} fill={color} stroke={colors.ink} strokeWidth={5} strokeLinejoin="round" />
        </Svg>
      </Animated.View>
    </GestureDetector>
  );
}
