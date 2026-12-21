// Animal Sounds tile illustration.
import Svg, { Circle, Path, Text as SvgText } from 'react-native-svg';

import { colors, fonts } from '@/theme/tokens';

import type { IconProps } from './IconProps';

// Animal Sounds art: a cow face with a speech bubble.
export function AnimalSoundsArt({ size = 120 }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 120 120" fill="none">
      <Circle cx={42} cy={70} r={28} fill={colors.white} stroke={colors.ink} strokeWidth={5} />
      <Circle cx={34} cy={64} r={4} fill={colors.ink} />
      <Circle cx={52} cy={64} r={4} fill={colors.ink} />
      <Path d="M18 50l-8-10M66 50l8-10" stroke={colors.ink} strokeWidth={5} strokeLinecap="round" />
      <Path d="M64 20h46v30H82l-10 10V50h-8z" fill={colors.sun} stroke={colors.ink} strokeWidth={4} strokeLinejoin="round" />
      <SvgText x={87} y={42} fontSize={18} fontFamily={fonts.display} fill={colors.ink} textAnchor="middle">moo</SvgText>
    </Svg>
  );
}
