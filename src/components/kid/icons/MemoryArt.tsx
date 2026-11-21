// Memory Match tile illustration.
import Svg, { Circle, Path, Rect } from 'react-native-svg';

import { colors } from '@/theme/tokens';

import type { IconProps } from './IconProps';

// Memory Match tile art (A2: ink outlines).
export function MemoryArt({ size = 120 }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 120 120" fill="none">
      <Rect x={14} y={22} width={42} height={58} rx={8} fill={colors.grape} stroke={colors.ink} strokeWidth={4} />
      <Rect x={64} y={40} width={42} height={58} rx={8} fill={colors.white} stroke={colors.ink} strokeWidth={4} />
      <Circle cx={85} cy={69} r={11} fill={colors.tomato} stroke={colors.ink} strokeWidth={4} />
      <Path d="M28 51h14M35 44v14" stroke={colors.white} strokeWidth={5} strokeLinecap="round" />
    </Svg>
  );
}
