// ABC Sounds tile illustration.
import Svg, { Rect, Text as SvgText } from 'react-native-svg';

import { colors, fonts } from '@/theme/tokens';

import type { IconProps } from './IconProps';

// ABC Sounds tile art (A2: ink outlines).
export function AbcArt({ size = 120 }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 120 120" fill="none">
      <Rect x={8} y={20} width={34} height={40} rx={8} fill={colors.tomato} stroke={colors.ink} strokeWidth={4} />
      <SvgText x={25} y={50} fontSize={28} fontFamily={fonts.display} fill={colors.white} textAnchor="middle">A</SvgText>
      <Rect x={43} y={46} width={34} height={40} rx={8} fill={colors.sun} stroke={colors.ink} strokeWidth={4} />
      <SvgText x={60} y={76} fontSize={28} fontFamily={fonts.display} fill={colors.ink} textAnchor="middle">B</SvgText>
      <Rect x={78} y={24} width={34} height={40} rx={8} fill={colors.sky} stroke={colors.ink} strokeWidth={4} />
      <SvgText x={95} y={54} fontSize={28} fontFamily={fonts.display} fill={colors.white} textAnchor="middle">C</SvgText>
    </Svg>
  );
}
