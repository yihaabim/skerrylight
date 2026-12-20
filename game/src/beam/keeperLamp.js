// The keeper's lamp: PETREL 4's belly searchlight on a gimbal. It locks onto the nearest
// running boat it can reach — within 110° either side of the nose, 12° to 80° below the
// horizon, 1100 m slant — and lights it. Strength falls off with slant range, so the pilot has
// to fly a tight, low orbit over the boat to keep the light on it.
import { DEG } from '../core/mathUtil.js';

export const LAMP = {
  yawLimitDeg: 110, // the belly gimbal swings past the beam, so a level orbit keeps the boat lit
  depressionDeg: [12, 80],
  fullRangeM: 650,
  maxRangeM: 1100,
  litThreshold: 0.45,
  bandFt: [250, 700],
};

/** Aim and strength toward a world point; null when it is outside the gimbal or range. */
export function aimAt(ac, x, y, z) {
  const dx = x - ac.x;
  const dz = z - ac.z;
  const dy = ac.y - y;
  const ground = Math.hypot(dx, dz);
  const slant = Math.hypot(ground, dy);
  const bearing = (Math.atan2(dx, -dz) / DEG + 360) % 360;
  let yaw = bearing - ac.headingDeg;
  yaw = ((yaw + 540) % 360) - 180;
  const depression = Math.atan2(dy, ground) / DEG;
  if (Math.abs(yaw) > LAMP.yawLimitDeg) return null;
  if (depression < LAMP.depressionDeg[0] || depression > LAMP.depressionDeg[1]) return null;
  if (slant > LAMP.maxRangeM) return null;
  const strength = slant <= LAMP.fullRangeM ? 1 : 1 - (slant - LAMP.fullRangeM) / (LAMP.maxRangeM - LAMP.fullRangeM);
  return { yaw, depression, slant, strength };
}

export function createKeeperLamp() {
  return { on: true, target: null, aim: null, strength: 0, poolX: 0, poolZ: 0, litSeconds: 0 };
}

/** Choose the target and work out where the pool of light falls this tick. */
export function updateLamp(lamp, ac, boats, dt) {
  lamp.target = null;
  lamp.aim = null;
  lamp.strength = 0;
  if (lamp.on) {
    let best = null;
    for (const b of boats) {
      if (b.state !== 'running') continue;
      const a = aimAt(ac, b.x, 2, b.z);
      if (a && (!best || a.slant < best.aim.slant)) best = { boat: b, aim: a };
    }
    if (best) {
      lamp.target = best.boat;
      lamp.aim = best.aim;
      lamp.strength = best.aim.strength;
      lamp.poolX = best.boat.x;
      lamp.poolZ = best.boat.z;
    }
  }
  if (!lamp.target) {
    // unlocked, the lamp hangs 30° below the nose
    const reach = Math.max(40, (ac.y - 0) / Math.tan(30 * DEG));
    lamp.poolX = ac.x + Math.sin(ac.headingDeg * DEG) * reach;
    lamp.poolZ = ac.z - Math.cos(ac.headingDeg * DEG) * reach;
  }
  if (lamp.target && lamp.strength >= LAMP.litThreshold) lamp.litSeconds += dt;
  return lamp;
}

/** True when the lamp is holding this boat bright enough for the skipper to see the marks. */
export function lampLights(lamp, boat) {
  return lamp.target === boat && lamp.strength >= LAMP.litThreshold;
}
