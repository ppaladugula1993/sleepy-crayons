// Opposites (Learn shelf): "What is the opposite of hot?" tap the picture.
import { oppositeRound } from '@/games/phonics/rounds';

import { ChoiceGame } from './ChoiceGame';

// Opposites screen.
export function OppositesScreen() {
  return <ChoiceGame voiceKey="intro_opposites" makeRound={(n) => oppositeRound(Math.random, n)} banner={(r) => `Opposite of ${r.target}`} />;
}
