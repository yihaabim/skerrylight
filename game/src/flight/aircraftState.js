// PETREL 4's state: where it is, how it is pointed and moving, its fuel, its keeper's crew
// aboard, the engines and the controls the pilot is holding. Every system reads and writes
// this one object.
import { fromKnots } from '../core/units.js';

export const AIRFRAME = {
  name: 'PETREL 4',
  emptyKg: 12400,
  crewKg: 420, // pilot, lamp operator and the relight crew
  fuelCapacityKg: 4400,
  maxThrustN: 24000, // two turboprops: ~130 kt level at 68% power, ~180 kt flat out
  wingAreaM2: 100,
  clMax: 1.85,
  stallKtEmpty: 62,
  vneKt: 190,
  waterTouchdownKt: [62, 85], // hull speeds for a water landing
  waterSinkFpm: 360, // more than this onto the water and the hull takes it
  runwaySinkFpm: 600,
};

export function createAircraftState(def, terrain) {
  const s = def.start;
  const ground = terrain.surfaceAt(s.x, s.z);
  return {
    x: s.x,
    y: ground + (s.altAgl ?? 200),
    z: s.z,
    headingDeg: s.headingDeg,
    pitchDeg: 0,
    bankDeg: 0,
    speedKt: s.speedKt,
    vsMs: 0,
    fuelKg: AIRFRAME.fuelCapacityKg * (s.fuel ?? 0.8),
    throttle: 0.68,
    flaps: 0,
    gearDown: false,
    onGround: s.onGround ?? false,
    onWater: false,
    crashed: false,
    gLoad: 1,
    aglM: s.altAgl ?? 200,
    initialSpeedMs: fromKnots(s.speedKt),
  };
}
