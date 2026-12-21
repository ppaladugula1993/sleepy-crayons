// Phonics game rounds (pure, seedable): first sounds, rhymes, word building, counting.
import { ANIMALS, BUILD_WORDS, LETTERS, OPPOSITES, RHYME_FAMILIES, WORDS, type PictureWord } from '@/content/phonics';
import { shuffle } from '@/games/mini/palette';

export interface ChoiceRound {
  prompt: string; // spoken and shown
  target: string; // letter or word the round is about
  choices: PictureWord[];
  answer: string; // word of the right choice
}

// Words that start with a letter.
export function wordsStartingWith(letter: string): PictureWord[] {
  const l = letter.toLowerCase();
  return WORDS.filter((w) => w.word.toLowerCase().startsWith(l));
}

// One "Which one starts with /b/?" round: 1 right picture + distractors starting with other letters.
export function firstSoundRound(rnd: () => number, choices = 3, letters: string[] = LETTERS.map((l) => l.letter)): ChoiceRound {
  const pool = letters.filter((l) => wordsStartingWith(l).length > 0);
  const letter = pool[Math.floor(rnd() * pool.length)];
  const info = LETTERS.find((l) => l.letter === letter);
  const right = shuffle(wordsStartingWith(letter), rnd)[0];
  const others = shuffle(
    WORDS.filter((w) => !w.word.toLowerCase().startsWith(letter.toLowerCase())),
    rnd,
  ).slice(0, choices - 1);
  return { prompt: `Which one starts with ${info?.sound ?? letter}?`, target: letter, choices: shuffle([right, ...others], rnd), answer: right.word };
}

// One "What rhymes with cat?" round.
export function rhymeRound(rnd: () => number, choices = 3): ChoiceRound {
  const fam = RHYME_FAMILIES[Math.floor(rnd() * RHYME_FAMILIES.length)];
  const [target, right] = shuffle(fam, rnd);
  const famWords = new Set(fam.map((w) => w.word));
  const others = shuffle(
    RHYME_FAMILIES.filter((f) => f !== fam)
      .flat()
      .filter((w) => !famWords.has(w.word)),
    rnd,
  ).slice(0, choices - 1);
  return { prompt: `What rhymes with ${target.word}?`, target: target.word, choices: shuffle([right, ...others], rnd), answer: right.word };
}

// A word to build plus its letters shuffled as tiles (always at least one tile out of place when possible).
export function buildRound(rnd: () => number, index?: number): { word: PictureWord; tiles: string[] } {
  const word = BUILD_WORDS[index ?? Math.floor(rnd() * BUILD_WORDS.length)];
  const letters = word.word.split('');
  let tiles = shuffle(letters, rnd);
  for (let i = 0; i < 5 && tiles.join('') === word.word && new Set(letters).size > 1; i++) tiles = shuffle(letters, rnd);
  return { word, tiles };
}

// Next letter index after a tile tap (only the next letter in order counts).
export function placeTile(word: string, placed: number, tile: string): number {
  return word[placed] === tile ? placed + 1 : placed;
}

// "c - a - t, cat!" spoken blend.
export function blendText(word: string): string {
  return `${word.split('').join(' ... ')} ... ${word}!`;
}

// A counting round: how many of one item (1–max), with 3 number choices.
export function countRound(rnd: () => number, max: number, items: string[]): { item: string; count: number; choices: number[] } {
  const count = 1 + Math.floor(rnd() * max);
  const item = items[Math.floor(rnd() * items.length)];
  const opts = new Set<number>([count]);
  while (opts.size < 3) opts.add(1 + Math.floor(rnd() * Math.max(max, 3)));
  return { item, count, choices: shuffle([...opts], rnd) };
}

// "Who says moo?" round.
export function animalRound(rnd: () => number, choices = 3): ChoiceRound {
  const picks = shuffle(ANIMALS, rnd).slice(0, choices);
  const right = picks[0];
  return { prompt: `Who says ${right.sound}?`, target: right.sound, choices: shuffle(picks, rnd), answer: right.word };
}

// "What is the opposite of hot?" round.
export function oppositeRound(rnd: () => number, choices = 3): ChoiceRound {
  const pairs = shuffle(OPPOSITES, rnd);
  const [a, b] = rnd() < 0.5 ? pairs[0] : [pairs[0][1], pairs[0][0]];
  const others = pairs.slice(1, choices).map((p) => p[Math.floor(rnd() * 2)]);
  return { prompt: `What is the opposite of ${a.word}?`, target: a.word, choices: shuffle([b, ...others], rnd), answer: b.word };
}
