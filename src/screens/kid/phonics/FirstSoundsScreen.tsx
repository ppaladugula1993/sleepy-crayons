// First Sounds (ABC shelf): hear a letter sound, tap the picture that starts with it.
import { firstSoundRound } from '@/games/phonics/rounds';

import { ChoiceGame } from './ChoiceGame';

// Little mode uses the 10 easiest letters; Big uses all.
const EASY = ['B', 'C', 'D', 'F', 'M', 'P', 'S', 'T', 'R', 'L'];

// First Sounds screen.
export function FirstSoundsScreen() {
  return (
    <ChoiceGame
      voiceKey="intro_sounds"
      makeRound={(n) => firstSoundRound(Math.random, n, n === 3 ? EASY : undefined)}
      banner={(r) => `${r.target} ${r.target.toLowerCase()}`}
    />
  );
}
