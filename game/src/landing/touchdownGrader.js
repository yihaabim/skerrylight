// Grading a touchdown, on the water or on Caird's runway: sink rate, speed and bank at the
// moment the hull or the wheels meet the surface, turned into a verdict, the damage it does
// and the points it earns.
import { AIRFRAME } from '../flight/aircraftState.js';
import { POINTS } from '../systems/scoreKeeper.js';

export function gradeTouchdown({ surface, sinkFpm, speedKt, bankDeg, swellM = 0, gearDown }) {
  const limit = surface === 'water' ? AIRFRAME.waterSinkFpm : AIRFRAME.runwaySinkFpm;
  const [lo, hi] = AIRFRAME.waterTouchdownKt;
  // swell makes the sea come up to meet the hull: it counts as extra sink
  const sink = sinkFpm + swellM * 90;
  if (surface === 'runway' && !gearDown) return { verdict: 'WHEELS UP', crash: true, cause: 'gearUp', sinkFpm: sink, speedKt, bankDeg };
  if (Math.abs(bankDeg) > 14) return { verdict: 'TIP IN', crash: true, cause: 'bankAtTouchdown', sinkFpm: sink, speedKt, bankDeg };
  if (sink > limit * 2.4) return { verdict: 'SLAMMED IN', crash: true, cause: 'sinkAtTouchdown', sinkFpm: sink, speedKt, bankDeg, limit };
  if (surface === 'water' && speedKt > hi + 22) return { verdict: 'PORPOISED', crash: true, cause: 'fastOnWater', sinkFpm: sink, speedKt, bankDeg };
  let verdict;
  let points;
  let hull = 0;
  if (sink <= limit * 0.5) {
    verdict = 'GREASER';
    points = POINTS.landingGreaser;
  } else if (sink <= limit) {
    verdict = 'FIRM';
    points = POINTS.landingFirm;
  } else {
    verdict = 'HARD';
    points = POINTS.landingHard;
    hull = Math.min(0.5, (sink - limit) / (limit * 2.5));
  }
  if (surface === 'water' && (speedKt < lo - 4 || speedKt > hi)) hull += 0.08;
  return { verdict, crash: false, points, hull, sinkFpm: Math.round(sink), speedKt: Math.round(speedKt), bankDeg: Math.round(bankDeg), limit };
}
