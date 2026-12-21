// Phonics content (ABC shelf): letters with sounds, picture words, rhyme families, blending words, read-along books.
// Pictures are system emoji so everything works offline with no image files.
import data from './phonics.json';

export interface PhonicsLetter {
  letter: string;
  sound: string; // how text-to-speech says the letter sound, e.g. "buh"
  word: string;
  emoji: string;
}

export interface PictureWord {
  word: string;
  emoji: string;
}

export interface BookPage {
  emoji: string;
  text: string;
}

export interface ReadBook {
  id: string;
  title: string;
  cover: string;
  pages: BookPage[];
}

export const LETTERS: PhonicsLetter[] = data.letters;
export const WORDS: PictureWord[] = data.words;
export const RHYME_FAMILIES: PictureWord[][] = data.rhymes;
export const BUILD_WORDS: PictureWord[] = data.build;
export const BOOKS: ReadBook[] = data.books;
export const COUNT_ITEMS: string[] = data.countItems;

export interface AnimalSound extends PictureWord {
  sound: string;
}
export const ANIMALS: AnimalSound[] = data.animals;
export const OPPOSITES: [PictureWord, PictureWord][] = data.opposites.map((p) => [p[0], p[1]] as [PictureWord, PictureWord]);

// Letter entry by capital letter.
export function getLetter(letter: string): PhonicsLetter | undefined {
  return LETTERS.find((l) => l.letter === letter.toUpperCase());
}

// Book by id.
export function getBook(id: string): ReadBook | undefined {
  return BOOKS.find((b) => b.id === id);
}
