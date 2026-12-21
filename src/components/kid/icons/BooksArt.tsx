// Read With Me tile illustration.
import Svg, { Circle, Path, Text as SvgText } from 'react-native-svg';

import { colors, fonts } from '@/theme/tokens';

import type { IconProps } from './IconProps';

// Read With Me tile art (A2: ink outlines).
export function BooksArt({ size = 120 }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 120 120" fill="none">
      <Path d="M60 30C46 22 26 22 12 28v62c14-6 34-6 48 2z" fill={colors.sun} stroke={colors.ink} strokeWidth={5} strokeLinejoin="round" />
      <Path d="M60 30c14-8 34-8 48-2v62c-14-6-34-6-48 2z" fill={colors.white} stroke={colors.ink} strokeWidth={5} strokeLinejoin="round" />
      <Path d="M72 48h24M72 60h24M72 72h16" stroke={colors.ink} strokeWidth={4} strokeLinecap="round" />
      <Circle cx={36} cy={58} r={10} fill={colors.tomato} stroke={colors.ink} strokeWidth={4} />
    </Svg>
  );
}
