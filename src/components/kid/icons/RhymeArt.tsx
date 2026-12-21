// Rhyme Time tile illustration.
import Svg, { Circle, Path, Text as SvgText } from 'react-native-svg';

import { colors, fonts } from '@/theme/tokens';

import type { IconProps } from './IconProps';

// Rhyme Time tile art (A2: ink outlines).
export function RhymeArt({ size = 120 }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 120 120" fill="none">
      <Circle cx={34} cy={52} r={24} fill={colors.pink} stroke={colors.ink} strokeWidth={5} />
      <Circle cx={86} cy={52} r={24} fill={colors.sky} stroke={colors.ink} strokeWidth={5} />
      <SvgText x={34} y={61} fontSize={22} fontFamily={fonts.display} fill={colors.ink} textAnchor="middle">cat</SvgText>
      <SvgText x={86} y={61} fontSize={22} fontFamily={fonts.display} fill={colors.ink} textAnchor="middle">hat</SvgText>
      <Path d="M34 84q26 26 52 0" stroke={colors.ink} strokeWidth={5} strokeLinecap="round" />
    </Svg>
  );
}
