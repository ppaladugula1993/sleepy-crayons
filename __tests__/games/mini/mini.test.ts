import { makeRound, popPrompt, targetsLeft } from '@/games/mini/colorPop';
import { DOT_PICTURES, dotsFor, nextDot } from '@/games/mini/dots';
import { allMatched, flip, makeDeck } from '@/games/mini/memory';
import { seeded, shuffle } from '@/games/mini/palette';
import { cellAt, gridSize, paintCell } from '@/games/mini/pixels';

describe('mini games', () => {
  it('pixel grid maps points to cells', () => {
    expect(gridSize('little')).toBe(8);
    expect(cellAt(0, 0, 400, 8)).toBe(0);
    expect(cellAt(399, 399, 400, 8)).toBe(63);
    expect(cellAt(-1, 5, 400, 8)).toBeNull();
    const c = paintCell([null, null], 1, '#fff');
    expect(c).toEqual([null, '#fff']);
    expect(paintCell(c, 1, '#fff')).toBe(c);
  });
  it('dots advance only on the expected dot; Little gets fewer dots', () => {
    expect(nextDot(2, 2)).toBe(3);
    expect(nextDot(2, 4)).toBe(2);
    const tree = DOT_PICTURES.find((p) => p.id === 'tree')!;
    expect(dotsFor(tree, 'little').length).toBeLessThan(tree.points.length);
    expect(dotsFor(tree, 'big')).toBe(tree.points);
  });
  it('memory deck pairs and matching', () => {
    const deck = makeDeck(['a', 'b', 'c', 'd'], 3, seeded(7));
    expect(deck).toHaveLength(6);
    const faces = deck.map((c) => c.face);
    for (const f of new Set(faces)) expect(faces.filter((x) => x === f)).toHaveLength(2);
    const a = deck[0];
    const b = deck.find((c) => c.id !== a.id && c.face === a.face)!;
    const r1 = flip(deck, [], a.id);
    expect(r1.open).toEqual([a.id]);
    const r2 = flip(r1.deck, r1.open, b.id);
    expect(r2.matched).toBe(true);
    expect(r2.deck.filter((c) => c.matched)).toHaveLength(2);
    expect(allMatched(r2.deck)).toBe(false);
  });
  it('color pop round has at least 3 targets and a spoken prompt', () => {
    const r = makeRound('little', seeded(3));
    expect(targetsLeft(r.bubbles, r.target)).toBeGreaterThanOrEqual(3);
    expect(popPrompt('sky')).toBe('Pop the blue bubbles!');
  });
  it('shuffle keeps items', () => {
    expect(shuffle([1, 2, 3, 4], seeded(1)).sort()).toEqual([1, 2, 3, 4]);
  });
});
