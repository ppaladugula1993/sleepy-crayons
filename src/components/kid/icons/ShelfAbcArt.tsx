// ABC shelf tab illustration.
import Svg, { Rect, Text as SvgText } from 'react-native-svg';

import { colors, fonts } from '@/theme/tokens';

import type { IconProps } from './IconProps';

// ABC shelf tab art (A2: ink outlines).
export function ShelfAbcArt({ size = 120 }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 120 120" fill="none">
      <Rect x={10} y={30} width={42} height={52} rx={10} fill={colors.sky} stroke={colors.ink} strokeWidth={5} />
      <SvgText x={31} y={70} fontSize={36} fontFamily={fonts.display} fill={colors.white} textAnchor="middle">A</SvgText>
      <Rect x={62} y={40} width={44} height={52} rx={10} fill={colors.sun} stroke={colors.ink} strokeWidth={5} />
      <SvgText x={84} y={80} fontSize={36} fontFamily={fonts.display} fill={colors.ink} textAnchor="middle">b</SvgText>
    </Svg>
  );
}
