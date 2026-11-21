// Color Pop: bubbles of several colors; pop the asked color.
import { PAINT_NAMES, type PaintKey } from './palette';

export interface Bubble {
  id: number;
  color: PaintKey;
  x: number; // 0–1
  y: number; // 0–1
  r: number; // 0–1 of the short side
  popped: boolean;
}

const POP_COLORS: PaintKey[] = ['tomato', 'sun', 'leaf', 'sky', 'grape', 'pink', 'orange'];

// A round: the target color and bubbles (at least 3 targets).
export function makeRound(ageMode: 'little' | 'big', rnd: () => number): { target: PaintKey; bubbles: Bubble[] } {
  const pool = POP_COLORS.slice(0, ageMode === 'little' ? 3 : 6);
  const target = pool[Math.floor(rnd() * pool.length)];
  const count = ageMode === 'little' ? 8 : 14;
  const cols = ageMode === 'little' ? 4 : 5;
  const bubbles: Bubble[] = [];
  for (let i = 0; i < count; i++) {
    const color = i < 3 ? target : pool[Math.floor(rnd() * pool.length)];
    const col = i % cols;
    const row = Math.floor(i / cols);
    const rows = Math.ceil(count / cols);
    bubbles.push({ id: i, color, x: (col + 0.5 + (rnd() - 0.5) * 0.4) / cols, y: (row + 0.5 + (rnd() - 0.5) * 0.4) / rows, r: 0.07 + rnd() * 0.04, popped: false });
  }
  return { target, bubbles };
}

// Targets still on screen.
export function targetsLeft(bubbles: Bubble[], target: PaintKey): number {
  return bubbles.filter((b) => !b.popped && b.color === target).length;
}

// What the mascot says for a round.
export function popPrompt(target: PaintKey): string {
  return `Pop the ${PAINT_NAMES[target]} bubbles!`;
}
