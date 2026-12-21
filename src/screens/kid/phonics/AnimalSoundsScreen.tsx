// Animal Sounds (Learn shelf): "Who says moo?" tap the animal.
import { animalRound } from '@/games/phonics/rounds';

import { ChoiceGame } from './ChoiceGame';

// Animal Sounds screen.
export function AnimalSoundsScreen() {
  return <ChoiceGame voiceKey="intro_animals" makeRound={(n) => animalRound(Math.random, n)} banner={(r) => `Who says “${r.target}”?`} />;
}
