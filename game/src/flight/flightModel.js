// How PETREL 4 flies: power against drag along the flight path, gravity on the climb, lift
// bending the path in a bank, a stall that drops the nose below the stall speed (which rises
// with fuel weight and falls with flap), damaged engines pulling the nose round, and the
// wind carrying the whole aircraft over the sea. One fixed step at a time.
import { AIRFRAME } from './aircraftState.js';
import { totalMassKg, stallSpeedKt, climbPenalty } from './weightAndBalance.js';
import { thrustShare, asymmetricYaw } from '../systems/damageModel.js';
import { burnKgPerMin } from '../systems/fuelPlanner.js';
import { DEG, clamp } from '../core/mathUtil.js';
import { fromKnots, knots } from '../core/units.js';

const RHO = 1.225;
const G = 9.81;
const INDUCED_K = 0.044; // 1 / (pi * aspect ratio 9 * efficiency 0.8)

export function stepFlight(ac, stick, damage, wind, dt) {
  const mass = totalMassKg(ac);
  const stallKt = stallSpeedKt(mass, ac.flaps);
  // throttle: SHIFT/CTRL move it a third per second
  ac.throttle = clamp(ac.throttle + stick.throttleDelta * dt * 0.33, 0, 1);
  if (ac.fuelKg <= 0) ac.throttle = 0;
  // attitude: commanded rates, a gentle return to level when the stick is centred
  const rollRate = 55 * stick.roll;
  ac.bankDeg = clamp(ac.bankDeg + rollRate * dt - (Math.abs(stick.roll) < 0.05 ? ac.bankDeg * 0.35 * dt : 0), -62, 62);
  const pitchRate = 22 * stick.pitch * (damage.tail < 0.6 ? 0.55 : 1);
  ac.pitchDeg = clamp(ac.pitchDeg + pitchRate * dt - (Math.abs(stick.pitch) < 0.05 ? ac.pitchDeg * 0.15 * dt : 0), -28, 22);
  // the stall: below the stall speed the nose falls and the aircraft sinks
  const stalled = ac.speedKt < stallKt;
  if (stalled) ac.pitchDeg -= 14 * dt;
  // power against drag along the path
  const v = fromKnots(ac.speedKt);
  const thrust = AIRFRAME.maxThrustN * ac.throttle * thrustShare(damage) * (1 - climbPenalty(mass) * 0.4);
  const loadFactor = 1 / Math.max(0.45, Math.cos(ac.bankDeg * DEG));
  // parasite drag (flaps and gear add to it) plus the induced drag of holding the weight up,
  // which grows as the aircraft slows and as the bank loads the wing
  const qS = 0.5 * RHO * v * v * AIRFRAME.wingAreaM2;
  const cl = Math.min(AIRFRAME.clMax * 1.3, (mass * G * loadFactor) / Math.max(1, qS));
  const cd = 0.035 + 0.028 * ac.flaps + (ac.gearDown ? 0.012 : 0) + INDUCED_K * cl * cl;
  const drag = qS * cd;
  const accel = (thrust - drag) / mass - G * Math.sin(ac.pitchDeg * DEG);
  const vNew = Math.max(fromKnots(30), v + accel * dt);
  ac.speedKt = knots(vNew);
  // the path: climb from pitch, extra sink when stalled; turn from bank (coordinated)
  const sink = stalled ? (stallKt - ac.speedKt) * 0.45 + 3 : 0;
  ac.vsMs = vNew * Math.sin(ac.pitchDeg * DEG) * Math.min(1, ac.speedKt / (stallKt * 1.15)) - sink;
  const turnRate = (G * Math.tan(ac.bankDeg * DEG)) / vNew / DEG; // degrees per second
  ac.headingDeg = (ac.headingDeg + (turnRate + asymmetricYaw(damage) + stick.yaw * 5) * dt + 360) % 360;
  ac.turnRateDegS = turnRate;
  ac.gLoad = loadFactor;
  // over the sea with the wind
  const air = wind.airVelocity();
  const horiz = vNew * Math.cos(ac.pitchDeg * DEG);
  ac.x += (Math.sin(ac.headingDeg * DEG) * horiz + air.x) * dt;
  ac.z += (-Math.cos(ac.headingDeg * DEG) * horiz + air.z) * dt;
  ac.y += ac.vsMs * dt;
  ac.fuelKg = Math.max(0, ac.fuelKg - (burnKgPerMin(mass, ac.throttle) / 60) * dt);
  ac.stalled = stalled;
  return ac;
}
