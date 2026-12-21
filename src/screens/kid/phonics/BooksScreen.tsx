// Read With Me (ABC shelf): short picture books; "Read to me" reads each page and lights up the words; every word is tappable.
import { useEffect, useRef, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { IconButton } from '@/components/kid/IconButton';
import { ArrowLeftIcon } from '@/components/kid/icons/ArrowLeftIcon';
import { ArrowRightIcon } from '@/components/kid/icons/ArrowRightIcon';
import { PlayIcon } from '@/components/kid/icons/PlayIcon';
import { PressableScale } from '@/components/kid/PressableScale';
import { BOOKS, type ReadBook } from '@/content/phonics';
import { playSound } from '@/services/audio';
import { sayText } from '@/services/voice';
import { border, colors, fonts, fontSize, radius, space } from '@/theme/tokens';
import { useLayout } from '@/theme/useLayout';

import { MiniShell } from '../mini/MiniShell';

const WORD_MS = 520;

// Books shelf and reader.
export function BooksScreen() {
  const { isTablet } = useLayout();
  const [book, setBook] = useState<ReadBook | null>(null);
  const [page, setPage] = useState(0);
  const [lit, setLit] = useState(-1);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);

  const stop = () => {
    if (timer.current) clearInterval(timer.current);
    timer.current = null;
    setLit(-1);
  };
  useEffect(() => stop, []);

  const readPage = (b: ReadBook, p: number) => {
    stop();
    const words = b.pages[p].text.split(' ');
    sayText(b.pages[p].text, 0.8);
    let i = 0;
    setLit(0);
    timer.current = setInterval(() => {
      i += 1;
      if (i >= words.length) stop();
      else setLit(i);
    }, WORD_MS);
  };
  const go = (p: number) => {
    if (!book) return;
    const n = Math.max(0, Math.min(book.pages.length - 1, p));
    setPage(n);
    playSound('tap');
    readPage(book, n);
  };

  if (book) {
    const pg = book.pages[page];
    const last = page === book.pages.length - 1;
    return (
      <MiniShell
        voiceKey="intro_books"
        left={
          <View style={styles.nav}>
            <IconButton icon={<ArrowLeftIcon />} accessibilityLabel="Back a page" onPress={() => (page === 0 ? (stop(), setBook(null)) : go(page - 1))} />
            <IconButton icon={<PlayIcon />} accessibilityLabel="Read to me" onPress={() => readPage(book, page)} />
            <IconButton icon={<ArrowRightIcon />} accessibilityLabel="Next page" onPress={() => (last ? (stop(), setBook(null)) : go(page + 1))} />
          </View>
        }
      >
        <View style={styles.reader}>
          <Text style={{ fontSize: isTablet ? 160 : 110 }}>{pg.emoji}</Text>
          <View style={styles.sentence}>
            {pg.text.split(' ').map((w, i) => (
              <PressableScale key={`${page}-${i}`} accessibilityLabel={w} onPress={() => sayText(w.replace(/[^\w'-]/g, ''), 0.8)} style={[styles.word, lit === i && styles.wordLit]}>
                <Text style={[styles.wordText, { fontSize: isTablet ? 44 : 32 }]}>{w}</Text>
              </PressableScale>
            ))}
          </View>
          <Text style={styles.pageNum}>{`${page + 1} / ${book.pages.length}`}</Text>
        </View>
      </MiniShell>
    );
  }

  return (
    <MiniShell voiceKey="intro_books">
      <ScrollView contentContainerStyle={styles.shelf}>
        {BOOKS.map((b) => (
          <PressableScale
            key={b.id}
            accessibilityLabel={b.title}
            onPress={() => {
              setBook(b);
              setPage(0);
              playSound('bubble');
              readPage(b, 0);
            }}
            style={[styles.cover, { width: isTablet ? 200 : 150 }]}
          >
            <Text style={{ fontSize: isTablet ? 80 : 60 }}>{b.cover}</Text>
            <Text style={styles.title}>{b.title}</Text>
          </PressableScale>
        ))}
      </ScrollView>
    </MiniShell>
  );
}

const styles = StyleSheet.create({
  nav: { flexDirection: 'row', gap: space.sm },
  shelf: { flexDirection: 'row', flexWrap: 'wrap', gap: space.lg, justifyContent: 'center', paddingBottom: space.xl },
  cover: { aspectRatio: 0.8, backgroundColor: colors.surface, borderRadius: radius.panel, borderWidth: border.thick, borderColor: colors.tint.grape.border, alignItems: 'center', justifyContent: 'center', gap: space.sm, padding: space.md },
  title: { fontFamily: fonts.display, fontSize: fontSize.body, color: colors.ink, textAlign: 'center' },
  reader: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: space.xl },
  sentence: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: space.sm },
  word: { borderRadius: radius.pill, paddingHorizontal: space.sm, paddingVertical: space.xs },
  wordLit: { backgroundColor: colors.tint.sun.fill },
  wordText: { fontFamily: fonts.display, color: colors.ink },
  pageNum: { fontFamily: fonts.body, fontSize: fontSize.label, color: colors.inkMuted },
});
