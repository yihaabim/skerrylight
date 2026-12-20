// The crash investigator: for every way a sortie can end badly, the cause in the numbers the
// flight recorder kept, what it did, and the one thing to do differently — CAUSE, EFFECT, FIX.
import { AIRFRAME } from '../flight/aircraftState.js';

export function investigate(event) {
  const v = event.values ?? {};
  switch (event.cause) {
    case 'sinkAtTouchdown':
      return { title: 'SLAMMED INTO THE SEA', cause: `Touched down sinking ${v.sinkFpm} fpm (hull limit ${v.limit}).`, effect: 'The hull stove in at the step and the aircraft flipped.', fix: `Hold 75 kt, flaps 2, and flare to under ${v.limit} fpm before the hull meets the water.` };
    case 'bankAtTouchdown':
      return { title: 'TIP FLOAT DUG IN', cause: `Touched down banked ${Math.abs(v.bankDeg)}°.`, effect: 'The low tip float caught the swell and cartwheeled the hull.', fix: 'Level the wings before the last 50 ft — crab into the wind, not a bank.' };
    case 'fastOnWater':
      return { title: 'PORPOISED AND BROKE UP', cause: `Touched the water at ${v.speedKt} kt (window ${AIRFRAME.waterTouchdownKt[0]}–${AIRFRAME.waterTouchdownKt[1]}).`, effect: 'The hull skipped off the swell and came down nose first.', fix: 'Throttle back early: the touchdown window is painted teal on the speed tape.' };
    case 'gearUp':
      return { title: 'WHEELS-UP ON CAIRD', cause: 'Landed on the runway with the gear still up.', effect: 'The hull ground along the tarmac and tore open.', fix: 'Press G on the base leg — GEAR lights green on the panel.' };
    case 'terrain':
      return { title: `FLEW INTO ${v.where ?? 'THE ROCKS'}`, cause: `Hit ground at ${v.aglFt ?? 0} ft above the sea, ${v.speedKt} kt.`, effect: 'The aircraft struck the island.', fix: 'Orbit over open water: keep the lamp band (250–700 ft) and turn away from the cliffs.' };
    case 'stall':
      return { title: 'STALLED IN THE ORBIT', cause: `Speed fell to ${v.speedKt} kt in a ${Math.abs(v.bankDeg)}° bank (stall ${v.stallKt} kt).`, effect: 'The low wing dropped and the aircraft spun into the sea.', fix: 'Orbit at 95–110 kt and add power in the turn; bank steepens the stall.' };
    case 'fuel':
      return { title: 'RAN THE TANKS DRY', cause: `Both engines stopped with ${v.miles ?? '?'} to go.`, effect: 'The aircraft glided down short of Caird.', fix: 'Head home when BINGO lights — the decision card shows fuel on landing for each plan.' };
    case 'gale':
      return { title: 'CAUGHT BY THE MORRAN', cause: 'The gale front reached the strip before PETREL 4 was down.', effect: 'Forty-knot gusts and the rain closed Caird; the sortie was abandoned.', fix: 'Watch the countdown in the Morran banner: leave the Sound with 4 minutes in hand.' };
    default:
      return { title: 'SORTIE ENDED', cause: event.cause, effect: '', fix: '' };
  }
}
