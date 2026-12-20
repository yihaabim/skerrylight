// The campaign: six sorties over the Harrow Skerries, each its own file with its own islands,
// weather, lights, boats and goals. The board, the shots and the session all look sorties up here.
import s1 from './s1-knapRelightTraining.js';
import s2 from './s2-sorrowSoundEscort.js';
import s3 from './s3-varraNightBlackout.js';
import s4 from './s4-elderwickReefNarrows.js';
import s5 from './s5-longReachFuelRun.js';
import s6 from './s6-morranEyeLastStand.js';

export const SORTIES = [s1, s2, s3, s4, s5, s6];

export function getSortie(id) {
  return SORTIES.find((s) => s.id === id) ?? SORTIES[1];
}
