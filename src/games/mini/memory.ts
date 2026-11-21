// Memory Match deck and matching rules.
import { shuffle } from './palette';

export interface Card {
  id: number;
  face: string;
  matched: boolean;
}

// A shuffled deck of `pairs` pairs from `faces`.
export function makeDeck(faces: readonly string[], pairs: number, rnd: () => number): Card[] {
  const chosen = shuffle(faces, rnd).slice(0, pairs);
  return shuffle([...chosen, ...chosen], rnd).map((face, id) => ({ id, face, matched: false }));
}

// Applies a flip: returns the new deck and the open card ids after the turn.
export function flip(deck: Card[], open: number[], id: number): { deck: Card[]; open: number[]; matched: boolean } {
  if (open.includes(id) || deck[id].matched || open.length >= 2) return { deck, open, matched: false };
  const next = [...open, id];
  if (next.length < 2) return { deck, open: next, matched: false };
  const [a, b] = next;
  if (deck[a].face === deck[b].face) {
    return { deck: deck.map((c) => (c.id === a || c.id === b ? { ...c, matched: true } : c)), open: [], matched: true };
  }
  return { deck, open: next, matched: false };
}

// True when every card is matched.
export function allMatched(deck: Card[]): boolean {
  return deck.every((c) => c.matched);
}
