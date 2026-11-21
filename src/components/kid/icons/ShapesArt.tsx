// Shape Builder tile illustration.
import Svg, { Circle, Path, Rect } from 'react-native-svg';

import { colors } from '@/theme/tokens';

import type { IconProps } from './IconProps';

// Shape Builder tile art (A2: ink outlines).
export function ShapesArt({ size = 120 }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 120 120" fill="none">
      <Rect x={18} y={60} width={40} height={40} fill={colors.sky} stroke={colors.ink} strokeWidth={4} />
      <Path d="M38 18L62 58H14Z" fill={colors.tomato} stroke={colors.ink} strokeWidth={4} strokeLinejoin="round" />
      <Circle cx={82} cy={78} r={22} fill={colors.sun} stroke={colors.ink} strokeWidth={4} />
    </Svg>
  );
}
