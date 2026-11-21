// Pixel Art tile illustration.
import Svg, { Path, Rect } from 'react-native-svg';

import { colors } from '@/theme/tokens';

import type { IconProps } from './IconProps';

// Pixel Art tile art (A2: ink outlines).
export function PixelArt({ size = 120 }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 120 120" fill="none">
      <Rect x={20} y={20} width={26} height={26} fill={colors.tomato} stroke={colors.ink} strokeWidth={4} />
      <Rect x={46} y={20} width={26} height={26} fill={colors.sun} stroke={colors.ink} strokeWidth={4} />
      <Rect x={72} y={46} width={26} height={26} fill={colors.sky} stroke={colors.ink} strokeWidth={4} />
      <Rect x={20} y={72} width={26} height={26} fill={colors.leaf} stroke={colors.ink} strokeWidth={4} />
      <Rect x={46} y={46} width={26} height={26} fill={colors.grape} stroke={colors.ink} strokeWidth={4} />
      <Path d="M72 98h26V72" stroke={colors.ink} strokeWidth={4} />
    </Svg>
  );
}
