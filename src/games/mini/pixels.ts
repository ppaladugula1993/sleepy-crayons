// Pixel Art grid helpers.
// Grid size per age mode.
export function gridSize(ageMode: 'little' | 'big'): number {
  return ageMode === 'little' ? 8 : 14;
}

// Cell index under a point inside a square board of `boardPx`.
export function cellAt(x: number, y: number, boardPx: number, n: number): number | null {
  if (x < 0 || y < 0 || x >= boardPx || y >= boardPx) return null;
  const c = Math.floor((x / boardPx) * n);
  const r = Math.floor((y / boardPx) * n);
  return r * n + c;
}

// Paints one cell (immutable).
export function paintCell(cells: (string | null)[], i: number, hex: string | null): (string | null)[] {
  if (cells[i] === hex) return cells;
  const next = [...cells];
  next[i] = hex;
  return next;
}
