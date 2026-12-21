// First Sounds tile illustration.
import Svg, { Circle, Path, Text as SvgText } from 'react-native-svg';

import { colors, fonts } from '@/theme/tokens';

import type { IconProps } from './IconProps';

// First Sounds tile art (A2: ink outlines).
export function SoundsArt({ size = 120 }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 120 120" fill="none">
      <Path d="M18 48h16l20-16v56L34 72H18z" fill={colors.grape} stroke={colors.ink} strokeWidth={5} strokeLinejoin="round" />
      <Path d="M66 44q10 16 0 32M78 34q20 26 0 52" stroke={colors.ink} strokeWidth={5} strokeLinecap="round" />
      <Circle cx={96} cy={60} r={14} fill={colors.sun} stroke={colors.ink} strokeWidth={4} />
      <SvgText x={96} y={67} fontSize={20} fontFamily={fonts.display} fill={colors.ink} textAnchor="middle">b</SvgText>
    </Svg>
  );
}
