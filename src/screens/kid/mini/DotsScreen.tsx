// Dot-to-Dot (Learn): tap numbered dots in order; the picture fills in and the mascot cheers.
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { Polygon, Polyline } from 'react-native-svg';

import { IconButton } from '@/components/kid/IconButton';
import { ArrowRightIcon } from '@/components/kid/icons/ArrowRightIcon';
import { DOT_PICTURES, dotsFor, nextDot } from '@/games/mini/dots';
import { playSound } from '@/services/audio';
import { sayText } from '@/services/voice';
import { border, colors, fonts, fontSize, radius } from '@/theme/tokens';
import { useLayout } from '@/theme/useLayout';

import { MiniShell } from './MiniShell';

// Dot-to-Dot screen.
export function DotsScreen() {
  const { ageMode, width, height } = useLayout();
  const [pic, setPic] = useState(0);
  const [next, setNext] = useState(0);
  const picture = DOT_PICTURES[pic % DOT_PICTURES.length];
  const dots = dotsFor(picture, ageMode);
  const done = next >= dots.length;
  const size = Math.floor(Math.min(width - 32, height - 200));
  const dot = ageMode === 'little' ? 56 : 46;
  const px = (v: number) => (v / 100) * (size - dot) + dot / 2;

  const tapDot = (i: number) => {
    if (done) return;
    const n = nextDot(next, i);
    if (n === next) {
      playSound('undo', 0.3);
      return;
    }
    playSound('tap');
    sayText(String(i + 1));
    setNext(n);
    if (n >= dots.length) {
      playSound('cheer');
      sayText(`You made ${picture.name}!`);
    }
  };

  return (
    <MiniShell
      voiceKey="intro_dots"
      left={
        <IconButton
          icon={<ArrowRightIcon />}
          accessibilityLabel="Next picture"
          onPress={() => {
            setPic((p) => p + 1);
            setNext(0);
          }}
        />
      }
    >
      <View style={styles.center}>
        <View style={[styles.board, { width: size, height: size }]}>
          <Svg width={size} height={size}>
            {done ? (
              <Polygon points={dots.map(([x, y]) => `${px(x)},${px(y)}`).join(' ')} fill={colors[picture.fill]} stroke={colors.ink} strokeWidth={6} strokeLinejoin="round" />
            ) : (
              <Polyline points={dots.slice(0, next).map(([x, y]) => `${px(x)},${px(y)}`).join(' ')} fill="none" stroke={colors.ink} strokeWidth={6} strokeLinejoin="round" strokeLinecap="round" />
            )}
          </Svg>
          {done
            ? null
            : dots.map(([x, y], i) => (
                <Pressable
                  key={i}
                  accessibilityRole="button"
                  accessibilityLabel={`Dot ${i + 1}`}
                  onPress={() => tapDot(i)}
                  style={[styles.dot, { width: dot, height: dot, left: px(x) - dot / 2, top: px(y) - dot / 2 }, i < next && styles.dotDone, i === next && styles.dotNext]}
                >
                  <Text style={styles.num}>{i + 1}</Text>
                </Pressable>
              ))}
        </View>
      </View>
    </MiniShell>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  board: { backgroundColor: colors.surface, borderRadius: radius.panel, borderWidth: border.thick, borderColor: colors.borderSoft },
  dot: { position: 'absolute', borderRadius: radius.round, backgroundColor: colors.surface, borderWidth: border.normal, borderColor: colors.ink, alignItems: 'center', justifyContent: 'center' },
  dotDone: { backgroundColor: colors.tint.leaf.fill },
  dotNext: { backgroundColor: colors.tint.sun.fill, borderWidth: border.selected },
  num: { fontFamily: fonts.display, fontSize: fontSize.body, color: colors.ink },
});
