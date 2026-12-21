// Opposites tile illustration.
import Svg, { Circle, Path } from 'react-native-svg';

import { colors } from '@/theme/tokens';

import type { IconProps } from './IconProps';

// Opposites art: sun and moon halves.
export function OppositesArt({ size = 120 }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 120 120" fill="none">
      <Circle cx={36} cy={60} r={22} fill={colors.sun} stroke={colors.ink} strokeWidth={5} />
      <Path d="M36 22v8M36 90v8M6 60h8M58 60h-2M14 38l6 6M14 82l6-6" stroke={colors.ink} strokeWidth={4} strokeLinecap="round" />
      <Path d="M96 34a28 28 0 1 0 0 52 22 22 0 0 1 0-52z" fill={colors.grape} stroke={colors.ink} strokeWidth={5} strokeLinejoin="round" />
      <Path d="M60 20v80" stroke={colors.ink} strokeWidth={3} strokeDasharray="6 6" />
    </Svg>
  );
}
