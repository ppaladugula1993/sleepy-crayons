// Spin Art tile illustration.
import Svg, { Circle, Path } from 'react-native-svg';

import { colors } from '@/theme/tokens';

import type { IconProps } from './IconProps';

// Spin Art tile art (A2: ink outlines).
export function SpinArt({ size = 120 }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 120 120" fill="none">
      <Circle cx={60} cy={60} r={46} fill={colors.white} stroke={colors.ink} strokeWidth={4} />
      <Path d="M60 60c10-14 30-8 28 10M60 60c-14-10-8-30 10-28M60 60c-10 14-30 8-28-10" stroke={colors.pink} strokeWidth={8} strokeLinecap="round" />
      <Path d="M60 60c14 10 8 30-10 28" stroke={colors.sky} strokeWidth={8} strokeLinecap="round" />
      <Circle cx={60} cy={60} r={7} fill={colors.ink} />
    </Svg>
  );
}
