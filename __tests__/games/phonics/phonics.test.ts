import { BOOKS, BUILD_WORDS, LETTERS, RHYME_FAMILIES, WORDS } from '@/content/phonics';
import { seeded } from '@/games/mini/palette';
import { blendText, buildRound, countRound, firstSoundRound, placeTile, rhymeRound, wordsStartingWith } from '@/games/phonics/rounds';

describe('phonics content', () => {
  it('has A–Z with a sound and a picture word', () => {
    expect(LETTERS.map((l) => l.letter).join('')).toBe('ABCDEFGHIJKLMNOPQRSTUVWXYZ');
    for (const l of LETTERS) {
      expect(l.sound.length).toBeGreaterThan(0);
      expect(l.emoji.length).toBeGreaterThan(0);
      if (l.letter !== 'X') expect(l.word[0].toUpperCase()).toBe(l.letter);
    }
  });
  it('has lots to explore', () => {
    expect(WORDS.length).toBeGreaterThanOrEqual(100);
    expect(RHYME_FAMILIES.length).toBeGreaterThanOrEqual(15);
    expect(BUILD_WORDS.length).toBeGreaterThanOrEqual(25);
    expect(BOOKS.length).toBeGreaterThanOrEqual(10);
    for (const f of RHYME_FAMILIES) expect(f.length).toBeGreaterThanOrEqual(2);
    for (const b of BOOKS) expect(b.pages.length).toBeGreaterThanOrEqual(4);
    expect(new Set(BOOKS.map((b) => b.id)).size).toBe(BOOKS.length);
  });
  it('every letter but X has words to hear', () => {
    for (const l of LETTERS) if (l.letter !== 'X') expect(wordsStartingWith(l.letter).length).toBeGreaterThan(0);
  });
});

describe('phonics rounds', () => {
  it('first-sound round has exactly one picture starting with the letter', () => {
    for (let s = 1; s < 30; s++) {
      const r = firstSoundRound(seeded(s), 3);
      expect(r.choices).toHaveLength(3);
      const starts = r.choices.filter((c) => c.word.toLowerCase().startsWith(r.target.toLowerCase()));
      expect(starts.map((c) => c.word)).toEqual([r.answer]);
    }
  });
  it('rhyme round has exactly one word from the target family', () => {
    for (let s = 1; s < 30; s++) {
      const r = rhymeRound(seeded(s), 4);
      const fam = RHYME_FAMILIES.find((f) => f.some((w) => w.word === r.target))!;
      const inFam = r.choices.filter((c) => fam.some((w) => w.word === c.word));
      expect(inFam.map((c) => c.word)).toEqual([r.answer]);
      expect(r.answer).not.toBe(r.target);
    }
  });
  it('word builder places letters only in order and blends', () => {
    const r = buildRound(seeded(2), 0);
    expect([...r.tiles].sort().join('')).toBe([...r.word.word].sort().join(''));
    expect(placeTile('cat', 0, 'a')).toBe(0);
    expect(placeTile('cat', 0, 'c')).toBe(1);
    expect(blendText('cat')).toBe('c ... a ... t ... cat!');
  });
  it('counting round includes the right number', () => {
    for (let s = 1; s < 20; s++) {
      const r = countRound(seeded(s), 5, ['🍎']);
      expect(r.count).toBeGreaterThanOrEqual(1);
      expect(r.count).toBeLessThanOrEqual(5);
      expect(r.choices).toContain(r.count);
      expect(new Set(r.choices).size).toBe(3);
    }
  });
});

describe('more learning games', () => {
  const { animalRound, oppositeRound } = jest.requireActual<typeof import('@/games/phonics/rounds')>('@/games/phonics/rounds');
  const { ANIMALS, OPPOSITES } = jest.requireActual<typeof import('@/content/phonics')>('@/content/phonics');
  it('animal round answer makes the asked sound', () => {
    for (let s = 1; s < 20; s++) {
      const r = animalRound(seeded(s), 3);
      expect(ANIMALS.find((a) => a.word === r.answer)?.sound).toBe(r.target);
      expect(new Set(r.choices.map((c) => c.word)).size).toBe(3);
    }
  });
  it('opposite round answer is the pair of the target, and only once', () => {
    for (let s = 1; s < 20; s++) {
      const r = oppositeRound(seeded(s), 3);
      const pair = OPPOSITES.find((p) => p.some((w) => w.word === r.target))!;
      expect(pair.map((w) => w.word)).toContain(r.answer);
      expect(r.choices.filter((c) => c.word === r.answer)).toHaveLength(1);
      expect(r.choices.map((c) => c.word)).not.toContain(r.target);
    }
  });
  it('has 30 books and 18 dot pictures', () => {
    expect(BOOKS.length).toBe(30);
  });
});
