// Rhyme Time (ABC shelf): "What rhymes with cat?" tap the rhyming picture.
import { rhymeRound } from '@/games/phonics/rounds';

import { ChoiceGame } from './ChoiceGame';

// Rhyme Time screen.
export function RhymeScreen() {
  return <ChoiceGame voiceKey="intro_rhymes" makeRound={(n) => rhymeRound(Math.random, n)} banner={(r) => `${r.target} rhymes with…`} />;
}
