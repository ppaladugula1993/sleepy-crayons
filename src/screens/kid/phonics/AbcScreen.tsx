// ABC Sounds (ABC shelf): 26 letter tiles; a letter page says its sound, shows words that start with it, and links to its coloring page.
import { router } from 'expo-router';
import { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { IconButton } from '@/components/kid/IconButton';
import { ArrowLeftIcon } from '@/components/kid/icons/ArrowLeftIcon';
import { ArrowRightIcon } from '@/components/kid/icons/ArrowRightIcon';
import { PressableScale } from '@/components/kid/PressableScale';
import { PrimaryButton } from '@/components/kid/PrimaryButton';
import { COLORING_PAGES } from '@/content/coloringPages';
import { LETTERS } from '@/content/phonics';
import { wordsStartingWith } from '@/games/phonics/rounds';
import { playSound } from '@/services/audio';
import { sayText } from '@/services/voice';
import { border, colors, fonts, fontSize, radius, space } from '@/theme/tokens';
import { useLayout } from '@/theme/useLayout';

import { MiniShell } from '../mini/MiniShell';
import { PictureCard } from './PictureCard';

const TINTS = ['tomato', 'sun', 'sky', 'leaf', 'grape', 'pink', 'orange'] as const;

// Spoken line for a letter.
export const letterLine = (i: number) => {
  const l = LETTERS[i];
  return `${l.letter}. ${l.letter} says ${l.sound}, like ${l.word}.`;
};

// ABC Sounds screen.
export function AbcScreen() {
  const { width, isTablet } = useLayout();
  const [open, setOpen] = useState<number | null>(null);
  const cols = isTablet ? 7 : 4;
  const tile = Math.floor((width - 32 - space.sm * (cols - 1)) / cols);

  const show = (i: number) => {
    playSound('tap');
    setOpen(i);
    sayText(letterLine(i));
  };

  if (open !== null) {
    const l = LETTERS[open];
    const page = COLORING_PAGES.find((p) => p.title.startsWith(`${l.letter} is for`));
    const words = wordsStartingWith(l.letter).slice(0, 8);
    return (
      <MiniShell
        voiceKey="intro_abc"
        left={
          <View style={styles.nav}>
            <IconButton icon={<ArrowLeftIcon />} accessibilityLabel="Previous letter" onPress={() => show((open + 25) % 26)} />
            <IconButton icon={<ArrowRightIcon />} accessibilityLabel="Next letter" onPress={() => show((open + 1) % 26)} />
          </View>
        }
      >
        <ScrollView contentContainerStyle={styles.page}>
          <PressableScale accessibilityLabel={`Hear ${l.letter}`} onPress={() => sayText(letterLine(open))} style={styles.bigLetter}>
            <Text style={styles.bigText}>{`${l.letter}${l.letter.toLowerCase()}`}</Text>
            <Text style={styles.bigEmoji}>{l.emoji}</Text>
          </PressableScale>
          <View style={styles.words}>
            {words.map((w) => (
              <PictureCard key={w.word} emoji={w.emoji} word={w.word} size={isTablet ? 120 : 96} onPress={() => sayText(`${w.word}. ${l.sound}, ${w.word}!`)} />
            ))}
          </View>
          <View style={styles.actions}>
            <PrimaryButton label="All letters" onPress={() => setOpen(null)} />
            {page ? <PrimaryButton label="Color it" onPress={() => router.push({ pathname: '/coloring/[pageId]', params: { pageId: page.id } })} /> : null}
          </View>
        </ScrollView>
      </MiniShell>
    );
  }

  return (
    <MiniShell voiceKey="intro_abc">
      <ScrollView contentContainerStyle={styles.grid}>
        {LETTERS.map((l, i) => {
          const t = colors.tint[TINTS[i % TINTS.length]];
          return (
            <PressableScale key={l.letter} accessibilityLabel={`Letter ${l.letter}`} onPress={() => show(i)} style={[styles.tile, { width: tile, height: tile, backgroundColor: t.fill, borderColor: t.border }]}>
              <Text style={[styles.tileLetter, { fontSize: tile * 0.42 }]}>{l.letter}</Text>
              <Text style={{ fontSize: tile * 0.26 }}>{l.emoji}</Text>
            </PressableScale>
          );
        })}
      </ScrollView>
    </MiniShell>
  );
}

const styles = StyleSheet.create({
  nav: { flexDirection: 'row', gap: space.sm },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm, paddingBottom: space.xl },
  tile: { borderRadius: radius.panel, borderWidth: border.thick, alignItems: 'center', justifyContent: 'center' },
  tileLetter: { fontFamily: fonts.display, color: colors.ink },
  page: { alignItems: 'center', gap: space.lg, paddingBottom: space.xl },
  bigLetter: { flexDirection: 'row', alignItems: 'center', gap: space.lg, backgroundColor: colors.surface, borderRadius: radius.panel, borderWidth: border.thick, borderColor: colors.borderSoft, paddingHorizontal: space.xl, paddingVertical: space.md },
  bigText: { fontFamily: fonts.display, fontSize: 96, color: colors.ink },
  bigEmoji: { fontSize: 88 },
  words: { flexDirection: 'row', flexWrap: 'wrap', gap: space.md, justifyContent: 'center' },
  actions: { flexDirection: 'row', gap: space.md, flexWrap: 'wrap', justifyContent: 'center' },
});
