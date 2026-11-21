// Kid paint colors (from tokens) shared by the mini games.
import { colors, drawingPalette } from '@/theme/tokens';

export type PaintKey = (typeof drawingPalette)[number];

// Hex for a palette key.
export function paintHex(k: PaintKey): string {
  return colors[k];
}

// Spoken color names for the paint keys.
export const PAINT_NAMES: Record<PaintKey, string> = {
  tomato: 'red',
  orange: 'orange',
  sun: 'yellow',
  leaf: 'green',
  sky: 'blue',
  grape: 'purple',
  pink: 'pink',
  brown: 'brown',
  black: 'black',
  white: 'white',
};

// Deterministic pseudo-random generator (tests and stable layouts).
export function seeded(seed: number): () => number {
  let s = seed >>> 0 || 1;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

// Fisher–Yates shuffle with a supplied random source.
export function shuffle<T>(items: readonly T[], rnd: () => number): T[] {
  const a = [...items];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
