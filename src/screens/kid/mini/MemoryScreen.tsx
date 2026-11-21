// Memory Match (Play): flip two cards; find all the pairs. Little 6 cards, Big 12.
import { useEffect, useState, type ComponentType } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { IconButton } from '@/components/kid/IconButton';
import { AquariumArt } from '@/components/kid/icons/AquariumArt';
import { GalleryArt } from '@/components/kid/icons/GalleryArt';
import type { IconProps } from '@/components/kid/icons/IconProps';
import { JigsawArt } from '@/components/kid/icons/JigsawArt';
import { KaleidoscopeArt } from '@/components/kid/icons/KaleidoscopeArt';
import { MusicArt } from '@/components/kid/icons/MusicArt';
import { RacetrackArt } from '@/components/kid/icons/RacetrackArt';
import { RedoIcon } from '@/components/kid/icons/RedoIcon';
import { StoriesArt } from '@/components/kid/icons/StoriesArt';
import { ZooArt } from '@/components/kid/icons/ZooArt';
import { allMatched, flip, makeDeck, type Card } from '@/games/mini/memory';
import { playSound } from '@/services/audio';
import { sayText } from '@/services/voice';
import { border, colors, radius, space } from '@/theme/tokens';
import { useLayout } from '@/theme/useLayout';

import { MiniShell } from './MiniShell';

const FACES: Record<string, ComponentType<IconProps>> = {
  fish: AquariumArt,
  car: RacetrackArt,
  zoo: ZooArt,
  music: MusicArt,
  jigsaw: JigsawArt,
  gallery: GalleryArt,
  book: StoriesArt,
  flower: KaleidoscopeArt,
};

// Memory Match screen.
export function MemoryScreen() {
  const { ageMode, width, height, isTablet } = useLayout();
  const pairs = ageMode === 'little' ? 3 : 6;
  const [deck, setDeck] = useState<Card[]>(() => makeDeck(Object.keys(FACES), pairs, Math.random));
  const [open, setOpen] = useState<number[]>([]);

  useEffect(() => {
    if (open.length < 2) return;
    const t = setTimeout(() => setOpen([]), 900);
    return () => clearTimeout(t);
  }, [open]);

  const tap = (id: number) => {
    const r = flip(deck, open, id);
    if (r.open === open && r.deck === deck) return;
    playSound(r.matched ? 'star' : 'tap');
    setDeck(r.deck);
    setOpen(r.open);
    if (r.matched && allMatched(r.deck)) {
      playSound('cheer');
      sayText('You found them all!');
    }
  };

  const cols = ageMode === 'little' ? 3 : isTablet ? 4 : 3;
  const rows = Math.ceil((pairs * 2) / cols);
  const card = Math.floor(Math.min((width - 32 - space.md * (cols - 1)) / cols, (height - 220 - space.md * (rows - 1)) / rows));

  return (
    <MiniShell
      voiceKey="intro_memory"
      left={
        <IconButton
          icon={<RedoIcon />}
          accessibilityLabel="New game"
          onPress={() => {
            setDeck(makeDeck(Object.keys(FACES), pairs, Math.random));
            setOpen([]);
          }}
        />
      }
    >
      <View style={[styles.grid, { width: cols * card + (cols - 1) * space.md }]}>
        {deck.map((c) => {
          const up = c.matched || open.includes(c.id);
          const Face = FACES[c.face];
          return (
            <Pressable key={c.id} accessibilityRole="button" accessibilityLabel={up ? c.face : 'Card'} onPress={() => tap(c.id)} style={[styles.card, { width: card, height: card }, up ? styles.up : styles.down, c.matched && styles.matched]}>
              {up ? <Face size={card * 0.7} /> : null}
            </Pressable>
          );
        })}
      </View>
    </MiniShell>
  );
}

const styles = StyleSheet.create({
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: space.md, alignSelf: 'center', marginTop: space.lg },
  card: { borderRadius: radius.panel, borderWidth: border.thick, alignItems: 'center', justifyContent: 'center' },
  down: { backgroundColor: colors.grape, borderColor: colors.ink },
  up: { backgroundColor: colors.surface, borderColor: colors.borderSoft },
  matched: { backgroundColor: colors.tint.leaf.fill, borderColor: colors.leaf },
});
