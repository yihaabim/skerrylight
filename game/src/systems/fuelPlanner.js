// Fuel planning: burn rate from mass and power, fuel for a leg, the bingo figure for the run
// home to Caird, and what a plan leaves in the tanks on landing. The decision card and the
// bingo light both call these, so the numbers on screen are the numbers the aircraft flies.
import { massWith } from '../flight/weightAndBalance.js';

export const RESERVE_KG = 480; // 12 minutes of loiter: land with less and the sortie is graded unsafe
export const CRUISE_KT = 140;
export const ORBIT_THROTTLE = 0.62; // the power a lamp orbit over a boat takes

/** Kilograms per minute at this mass and throttle. */
export function burnKgPerMin(massKg, throttle = 0.68) {
  return (massKg / 14000) * (16 + 52 * throttle * throttle);
}

/** Fuel for `distM` metres at cruise. */
export function fuelForLeg(distM, fuelKg, throttle = 0.72) {
  const minutes = distM / 1852 / CRUISE_KT * 60;
  return burnKgPerMin(massWith(fuelKg), throttle) * minutes;
}

/** Fuel for `seconds` of flying at `throttle` (orbits, approaches, taxiing). */
export function fuelForTime(seconds, fuelKg, throttle = ORBIT_THROTTLE) {
  return burnKgPerMin(massWith(fuelKg), throttle) * (seconds / 60);
}

/** Fuel needed now to get home from `homeM` metres out and still land with the reserve. */
export function bingoKg(homeM) {
  return RESERVE_KG + fuelForLeg(homeM, RESERVE_KG + 600, 0.7);
}

/** What a plan of legs and loiters leaves on landing: [{ distM } | { seconds, throttle }]. */
export function landingFuel(fuelKg, steps) {
  let fuel = fuelKg;
  for (const s of steps) fuel -= s.distM !== undefined ? fuelForLeg(s.distM, fuel) : fuelForTime(s.seconds, fuel, s.throttle);
  return { landKg: fuel, marginKg: fuel - RESERVE_KG, safe: fuel >= RESERVE_KG };
}
