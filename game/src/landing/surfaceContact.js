// Meeting the surface: the moment the hull touches the sea, the wheels touch Caird's runway, or
// anything touches rock. Grades the touchdown, applies its damage, and then runs the aircraft
// as a boat (or on its wheels): water drag, swell, the water brake, taxiing and the take-off run.
import { gradeTouchdown } from './touchdownGrader.js';
import { hit } from '../systems/damageModel.js';
import { stallSpeedKt, totalMassKg } from '../flight/weightAndBalance.js';
import { fpm, feet } from '../core/units.js';
import { DEG, clamp } from '../core/mathUtil.js';
import { fromKnots, knots } from '../core/units.js';

const HULL_CLEARANCE = 1.6; // metres from the aircraft's origin down to the keel

/** Check for contact this step. Returns null, or { kind: 'touchdown' | 'crash', ... }. */
export function checkContact(session) {
  const ac = session.aircraft;
  const coast = session.world.coast;
  if (ac.onWater || ac.onGround) return null;
  const ground = coast.heightAt(ac.x, ac.z);
  const surface = Math.max(0, ground);
  if (ac.y - HULL_CLEARANCE > surface) return null;
  const sinkFpm = Math.max(0, -fpm(ac.vsMs));
  if (ground > 0.5) {
    if (coast.onRunway(ac.x, ac.z)) {
      const g = gradeTouchdown({ surface: 'runway', sinkFpm, speedKt: ac.speedKt, bankDeg: ac.bankDeg, gearDown: ac.gearDown });
      if (g.crash) return { kind: 'crash', cause: g.cause, values: g };
      ac.onGround = true;
      ac.y = surface + HULL_CLEARANCE;
      ac.vsMs = 0;
      if (g.hull) hit(session.damage, 'hull', g.hull, 'hard landing', session.time);
      return { kind: 'touchdown', surface: 'runway', grade: g };
    }
    const isl = coast.islands.find((i) => Math.hypot(i.x - ac.x, i.z - ac.z) < (i.rx ?? i.r) * 1.4);
    return { kind: 'crash', cause: 'terrain', values: { where: isl ? isl.name : 'THE ROCKS', aglFt: 0, speedKt: Math.round(ac.speedKt) } };
  }
  const swellM = 0.4 + 2.2 * (session.galeSeverity ?? 0);
  const g = gradeTouchdown({ surface: 'water', sinkFpm, speedKt: ac.speedKt, bankDeg: ac.bankDeg, swellM });
  if (g.crash) return { kind: 'crash', cause: g.cause, values: g };
  ac.onWater = true;
  ac.y = HULL_CLEARANCE;
  ac.vsMs = 0;
  ac.pitchDeg = 2;
  ac.bankDeg = 0;
  if (g.hull) hit(session.damage, 'hull', g.hull, 'hard water landing', session.time);
  return { kind: 'touchdown', surface: 'water', grade: g };
}

/** Run the aircraft on the surface: drag, steering, the water brake and the take-off. */
export function stepOnSurface(session, stick, dt) {
  const ac = session.aircraft;
  const water = ac.onWater;
  const mass = totalMassKg(ac);
  const stallKt = stallSpeedKt(mass, ac.flaps);
  ac.throttle = clamp(ac.throttle + stick.throttleDelta * dt * 0.33, 0, 1);
  const v = fromKnots(ac.speedKt);
  const thrustAcc = (52000 * ac.throttle) / mass;
  const dragAcc = water ? 0.9 + 0.06 * v * v * 0.05 + (stick.waterBrake ? 2.5 : 0) : 0.4 + (stick.waterBrake ? 3.5 : 0);
  const vNew = Math.max(0, v + (thrustAcc - dragAcc) * dt);
  ac.speedKt = knots(vNew);
  ac.headingDeg = (ac.headingDeg + (stick.roll * 14 + stick.yaw * 10) * dt * Math.min(1, ac.speedKt / 6 + 0.3) + 360) % 360;
  ac.x += Math.sin(ac.headingDeg * DEG) * vNew * dt;
  ac.z += -Math.cos(ac.headingDeg * DEG) * vNew * dt;
  ac.bankDeg = 0;
  ac.vsMs = 0;
  const t = session.time;
  // riding the swell
  ac.pitchDeg = water ? 2 + Math.sin(t * 1.7) * (0.6 + 2 * (session.galeSeverity ?? 0)) : 0;
  ac.y = water ? 1.6 + Math.sin(t * 1.3) * 0.3 : session.world.coast.heightAt(ac.x, ac.z) + 1.6;
  // the take-off: past the stall with the stick back
  if (ac.speedKt > stallKt * 1.08 && stick.pitch < -0.3) {
    ac.onWater = false;
    ac.onGround = false;
    ac.pitchDeg = 6;
    ac.vsMs = 1.5;
    ac.y += 0.5;
    return 'airborne';
  }
  // running out of sea or off the runway
  const coast = session.world.coast;
  if (water && coast.heightAt(ac.x, ac.z) > -0.5) return 'beached';
  if (!water && !coast.onRunway(ac.x, ac.z) && ac.speedKt > 15) return 'overran';
  return null;
}

export { HULL_CLEARANCE, feet };
