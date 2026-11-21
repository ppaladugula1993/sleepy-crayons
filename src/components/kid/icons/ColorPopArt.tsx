// Color Pop tile illustration.
import Svg, { Circle, Path } from 'react-native-svg';

import { colors } from '@/theme/tokens';

import type { IconProps } from './IconProps';

// Color Pop tile art (A2: ink outlines).
export function ColorPopArt({ size = 120 }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 120 120" fill="none">
      <Circle cx={40} cy={44} r={22} fill={colors.sky} stroke={colors.ink} strokeWidth={4} />
      <Circle cx={82} cy={38} r={16} fill={colors.tomato} stroke={colors.ink} strokeWidth={4} />
      <Circle cx={70} cy={84} r={22} fill={colors.sun} stroke={colors.ink} strokeWidth={4} />
      <Circle cx={30} cy={88} r={10} fill={colors.leaf} stroke={colors.ink} strokeWidth={4} />
      <Path d="M32 36a10 10 0 0 1 8-4" stroke={colors.white} strokeWidth={4} strokeLinecap="round" />
    </Svg>
  );
}
