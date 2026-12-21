// Count With Me tile illustration.
import Svg, { Circle, Rect, Text as SvgText } from 'react-native-svg';

import { colors, fonts } from '@/theme/tokens';

import type { IconProps } from './IconProps';

// Count With Me tile art (A2: ink outlines).
export function CountArt({ size = 120 }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 120 120" fill="none">
      <Circle cx={30} cy={40} r={14} fill={colors.tomato} stroke={colors.ink} strokeWidth={4} />
      <Circle cx={62} cy={40} r={14} fill={colors.tomato} stroke={colors.ink} strokeWidth={4} />
      <Circle cx={94} cy={40} r={14} fill={colors.tomato} stroke={colors.ink} strokeWidth={4} />
      <Rect x={42} y={66} width={36} height={40} rx={10} fill={colors.sun} stroke={colors.ink} strokeWidth={4} />
      <SvgText x={60} y={97} fontSize={30} fontFamily={fonts.display} fill={colors.ink} textAnchor="middle">3</SvgText>
    </Svg>
  );
}
