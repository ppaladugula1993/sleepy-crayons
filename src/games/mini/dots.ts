// Dot-to-Dot pictures (0–100 coordinates) and progress rules.
export interface DotPicture {
  id: string;
  name: string;
  fill: 'sun' | 'tomato' | 'sky' | 'leaf' | 'grape' | 'pink' | 'orange';
  points: [number, number][];
}

export const DOT_PICTURES: DotPicture[] = [
  { id: 'star', name: 'a star', fill: 'sun', points: [[50, 8], [62, 38], [94, 38], [68, 58], [78, 90], [50, 70], [22, 90], [32, 58], [6, 38], [38, 38]] },
  { id: 'house', name: 'a house', fill: 'tomato', points: [[20, 90], [20, 48], [50, 16], [80, 48], [80, 90], [60, 90], [60, 66], [40, 66], [40, 90]] },
  { id: 'heart', name: 'a heart', fill: 'pink', points: [[50, 90], [16, 56], [10, 34], [20, 18], [36, 14], [50, 28], [64, 14], [80, 18], [90, 34], [84, 56]] },
  { id: 'fish', name: 'a fish', fill: 'orange', points: [[10, 50], [28, 30], [52, 24], [72, 36], [92, 20], [86, 50], [92, 80], [72, 64], [52, 76], [28, 70]] },
  { id: 'boat', name: 'a boat', fill: 'sky', points: [[10, 62], [90, 62], [76, 86], [24, 86], [10, 62], [48, 62], [48, 12], [78, 52], [48, 52]] },
  { id: 'tree', name: 'a tree', fill: 'leaf', points: [[44, 92], [44, 66], [16, 66], [34, 46], [22, 46], [50, 10], [78, 46], [66, 46], [84, 66], [56, 66], [56, 92]] },
  { id: 'rocket', name: 'a rocket', fill: 'grape', points: [[50, 6], [66, 28], [66, 66], [80, 84], [62, 78], [50, 92], [38, 78], [20, 84], [34, 66], [34, 28]] },
  { id: 'moon', name: 'the moon', fill: 'sun', points: [[60, 8], [34, 18], [20, 42], [24, 70], [44, 88], [72, 90], [52, 74], [44, 50], [48, 28]] },
  { id: 'diamond', name: 'a diamond', fill: 'sky', points: [[50, 6], [86, 40], [50, 94], [14, 40]] },
  { id: 'kite', name: 'a kite', fill: 'pink', points: [[50, 6], [80, 40], [50, 80], [20, 40], [50, 6], [50, 80], [44, 94], [56, 94]] },
  { id: 'umbrella', name: 'an umbrella', fill: 'grape', points: [[8, 50], [20, 26], [50, 12], [80, 26], [92, 50], [52, 50], [52, 84], [42, 90], [36, 82]] },
  { id: 'cup', name: 'a cup', fill: 'orange', points: [[20, 24], [72, 24], [68, 86], [24, 86], [20, 24], [72, 34], [88, 40], [86, 62], [70, 66]] },
  { id: 'arrow', name: 'an arrow', fill: 'tomato', points: [[8, 40], [58, 40], [58, 18], [94, 50], [58, 82], [58, 60], [8, 60]] },
  { id: 'crown', name: 'a crown', fill: 'sun', points: [[10, 80], [10, 28], [30, 52], [50, 16], [70, 52], [90, 28], [90, 80]] },
  { id: 'bell', name: 'a bell', fill: 'sun', points: [[50, 8], [66, 18], [72, 44], [76, 70], [88, 80], [12, 80], [24, 70], [28, 44], [34, 18]] },
  { id: 'cat', name: 'a cat face', fill: 'orange', points: [[18, 10], [38, 30], [62, 30], [82, 10], [86, 54], [70, 82], [50, 90], [30, 82], [14, 54]] },
  { id: 'sailboat', name: 'a sailboat', fill: 'leaf', points: [[52, 8], [86, 64], [52, 64], [52, 70], [92, 70], [76, 92], [24, 92], [8, 70], [48, 70], [48, 64], [20, 64], [48, 20]] },
  { id: 'mushroom', name: 'a mushroom', fill: 'tomato', points: [[8, 52], [20, 26], [50, 12], [80, 26], [92, 52], [62, 52], [64, 90], [36, 90], [38, 52]] },
];

// Fewer dots for Little: every other point (keeps first and closes the loop).
export function dotsFor(p: DotPicture, ageMode: 'little' | 'big'): [number, number][] {
  if (ageMode === 'big' || p.points.length <= 8) return p.points;
  return p.points.filter((_, i) => i % 2 === 0);
}

// Next dot index after tapping `tapped` (only the expected dot advances).
export function nextDot(expected: number, tapped: number): number {
  return tapped === expected ? expected + 1 : expected;
}
