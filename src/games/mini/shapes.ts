// Shape Builder shapes as SVG paths in a 100×100 box.
export type ShapeKind = 'circle' | 'square' | 'triangle' | 'star' | 'heart' | 'half';

export const SHAPES: { kind: ShapeKind; name: string; d: string }[] = [
  { kind: 'circle', name: 'circle', d: 'M50 6a44 44 0 1 0 0.01 0Z' },
  { kind: 'square', name: 'square', d: 'M8 8H92V92H8Z' },
  { kind: 'triangle', name: 'triangle', d: 'M50 6L94 92H6Z' },
  { kind: 'star', name: 'star', d: 'M50 4L62 38H96L68 58L80 94L50 72L20 94L32 58L4 38H38Z' },
  { kind: 'heart', name: 'heart', d: 'M50 90L12 52C-4 34 12 6 34 14C42 17 47 24 50 30C53 24 58 17 66 14C88 6 104 34 88 52Z' },
  { kind: 'half', name: 'half circle', d: 'M6 70A44 44 0 0 1 94 70Z' },
];
