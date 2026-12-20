// Salt in the engines: low under the Morran, spray whipped off the wave tops is drawn into the
// intakes and cakes the compressors. The lower and the rougher, the faster it builds, and the
// engine on the windward side takes most of it. It is the price of a low, bright lamp orbit:
// thrust falls (damageModel.thrustShare) and the weak side yaws the nose round.
import { hit } from './damageModel.js';
import { feet } from '../core/units.js';
import { DEG } from '../core/mathUtil.js';

export const SALT = {
  ceilingFt: 420, // spray reaches the intakes below this height
  severityFloor: 0.2, // and only once the gale is this close
  ratePerSec: 0.008, // engine health lost per second, flat on the water in the full gale
};

/** How hard spray is hitting at this height and gale severity (0..1). */
export function sprayLoad(aglM, severity) {
  const depth = Math.max(0, 1 - feet(aglM) / SALT.ceilingFt);
  const sea = Math.max(0, (severity - SALT.severityFloor) / (1 - SALT.severityFloor));
  return depth * sea;
}

/** One step of salt build-up on each engine; returns the spray load for the HUD. */
export function stepSalt(session, aglM, dt) {
  const ac = session.aircraft;
  if (ac.onWater || ac.onGround) return 0;
  const load = sprayLoad(aglM, session.galeSeverity ?? 0);
  if (load <= 0) return 0;
  // windward engine: the wind from the left of the nose salts the left engine harder
  const rel = (((session.wind.fromDeg - ac.headingDeg) % 360) + 540) % 360 - 180;
  const leftShare = 0.5 - 0.35 * Math.sin(rel * DEG);
  const total = SALT.ratePerSec * load * dt;
  session.saltAccum = session.saltAccum ?? { leftEngine: 0, rightEngine: 0 };
  session.saltAccum.leftEngine += total * leftShare;
  session.saltAccum.rightEngine += total * (1 - leftShare);
  // wear is booked in steps of 1%, so the damage log and the crash investigator see events
  for (const side of ['leftEngine', 'rightEngine']) {
    if (session.saltAccum[side] >= 0.01) {
      hit(session.damage, side, session.saltAccum[side], 'salt spray under the Morran', session.time);
      session.saltAccum[side] = 0;
    }
  }
  return load;
}
