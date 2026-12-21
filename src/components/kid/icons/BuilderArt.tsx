// Word Builder tile illustration.
import Svg, { Path, Rect, Text as SvgText } from 'react-native-svg';

import { colors, fonts } from '@/theme/tokens';

import type { IconProps } from './IconProps';

// Word Builder tile art (A2: ink outlines).
export function BuilderArt({ size = 120 }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 120 120" fill="none">
      <Rect x={10} y={40} width={30} height={34} rx={6} fill={colors.leaf} stroke={colors.ink} strokeWidth={4} />
      <SvgText x={25} y={65} fontSize={24} fontFamily={fonts.display} fill={colors.white} textAnchor="middle">c</SvgText>
      <Rect x={45} y={40} width={30} height={34} rx={6} fill={colors.orange} stroke={colors.ink} strokeWidth={4} />
      <SvgText x={60} y={65} fontSize={24} fontFamily={fonts.display} fill={colors.white} textAnchor="middle">a</SvgText>
      <Rect x={80} y={40} width={30} height={34} rx={6} fill={colors.sky} stroke={colors.ink} strokeWidth={4} />
      <SvgText x={95} y={65} fontSize={24} fontFamily={fonts.display} fill={colors.white} textAnchor="middle">t</SvgText>
      <Path d="M20 90h80" stroke={colors.ink} strokeWidth={5} strokeLinecap="round" />
    </Svg>
  );
}
