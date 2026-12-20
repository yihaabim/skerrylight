// Weight: fuel is the only load PETREL 4 burns off, so a heavy start means a higher stall speed
// and a slower climb out of the swell. These functions are the single source of truth that the
// flight model, the fuel planner and the decision card all share.
import { AIRFRAME } from './aircraftState.js';

export function totalMassKg(ac) {
  return AIRFRAME.emptyKg + AIRFRAME.crewKg + ac.fuelKg;
}

/** Mass for a hypothetical fuel load (for the planner's what-ifs). */
export function massWith(fuelKg) {
  return AIRFRAME.emptyKg + AIRFRAME.crewKg + fuelKg;
}

/** Stall speed in knots scales with the square root of mass (each flap stage lowers it 6%). */
export function stallSpeedKt(massKg, flaps = 0) {
  return AIRFRAME.stallKtEmpty * Math.sqrt(massKg / (AIRFRAME.emptyKg + 1500)) * (1 - 0.06 * flaps);
}

/** Climb penalty share: 0 light, ~0.3 with full fuel. */
export function climbPenalty(massKg) {
  return Math.max(0, (massKg - AIRFRAME.emptyKg) / AIRFRAME.fuelCapacityKg) * 0.3;
}
