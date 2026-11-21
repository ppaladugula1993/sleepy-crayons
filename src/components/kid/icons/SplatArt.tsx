// Splat Paint tile illustration.
import Svg, { Circle, Path } from 'react-native-svg';

import { colors } from '@/theme/tokens';

import type { IconProps } from './IconProps';

// Splat Paint tile art (A2: ink outlines).
export function SplatArt({ size = 120 }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 120 120" fill="none">
      <Circle cx={56} cy={60} r={30} fill={colors.pink} stroke={colors.ink} strokeWidth={4} />
      <Circle cx={96} cy={36} r={9} fill={colors.pink} stroke={colors.ink} strokeWidth={4} />
      <Circle cx={22} cy={96} r={7} fill={colors.pink} stroke={colors.ink} strokeWidth={4} />
      <Circle cx={92} cy={92} r={11} fill={colors.sun} stroke={colors.ink} strokeWidth={4} />
      <Circle cx={24} cy={30} r={10} fill={colors.sky} stroke={colors.ink} strokeWidth={4} />
      <Path d="M46 52a6 6 0 0 1 10 0" stroke={colors.ink} strokeWidth={4} strokeLinecap="round" />
    </Svg>
  );
}
