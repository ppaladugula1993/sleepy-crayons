// Dot-to-Dot tile illustration.
import Svg, { Circle, Path } from 'react-native-svg';

import { colors } from '@/theme/tokens';

import type { IconProps } from './IconProps';

// Dot-to-Dot tile art (A2: ink outlines).
export function DotsArt({ size = 120 }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 120 120" fill="none">
      <Path d="M60 16L72 46H102L78 64L88 96L60 76L32 96L42 64L18 46H48Z" stroke={colors.ink} strokeWidth={4} strokeDasharray="6 8" strokeLinejoin="round" />
      <Circle cx={60} cy={16} r={8} fill={colors.sun} stroke={colors.ink} strokeWidth={4} />
      <Circle cx={102} cy={46} r={8} fill={colors.sun} stroke={colors.ink} strokeWidth={4} />
      <Circle cx={88} cy={96} r={8} fill={colors.sun} stroke={colors.ink} strokeWidth={4} />
      <Circle cx={32} cy={96} r={8} fill={colors.sun} stroke={colors.ink} strokeWidth={4} />
      <Circle cx={18} cy={46} r={8} fill={colors.sun} stroke={colors.ink} strokeWidth={4} />
    </Svg>
  );
}
