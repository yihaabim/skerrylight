// How a boat makes its way up the Sorrow Sound. Lit — by the keeper's lamp or a lighthouse
// covering its leg — the skipper can see the marks and runs at full speed on the fairway. In the
// dark it slows to a crawl and the wind sets it toward the reef; touch a rock and it is aground.
import { pathLength, pointAtDistance } from '../sea/channelPath.js';
import { DEG } from '../core/mathUtil.js';

export const BOAT_SPEED_LIT = 12; // m/s on the fairway with light (a herring boat running for home)
export const BOAT_SPEED_DARK = 3.5; // m/s feeling the way in the dark
export const SET_RATE = 0.06; // metres of leeway per second per knot of crosswind, unlit

export function createFleet(def, reefs) {
  const length = pathLength(def.channel.path);
  const boats = def.boats.map((b, index) => ({
    ...b,
    index,
    s: 0,
    offset: 0, // metres off the fairway centreline, + to starboard
    x: def.channel.path[0].x,
    z: def.channel.path[0].z,
    headingDeg: 0,
    state: 'waiting', // waiting | running | home | aground
    lit: false,
    litBy: '',
    reefM: 999,
    speed: 0,
    darkSeconds: 0,
    runSeconds: 0,
    darkShare: 0,
  }));

  function nearestReef(x, z) {
    let best = 1e9;
    for (const r of reefs) best = Math.min(best, Math.hypot(r.x - x, r.z - z) - r.r);
    return best;
  }

  /**
   * Step every boat. `lightFor(boat, leg)` returns who lights it ('' when dark).
   * Returns events: [{ boat, kind: 'home' | 'aground' | 'start' }].
   */
  function step(time, dt, wind, lightFor) {
    const events = [];
    for (const b of boats) {
      if (b.state === 'waiting') {
        if (time >= b.startAt) {
          b.state = 'running';
          b.s = Math.max(0, (time - b.startAt) * BOAT_SPEED_LIT * 0.5);
          events.push({ boat: b, kind: 'start' });
        } else continue;
      }
      if (b.state !== 'running') continue;
      const p = pointAtDistance(def.channel.path, b.s);
      b.litBy = lightFor(b, p.leg);
      b.lit = b.litBy !== '';
      b.speed = b.lit ? BOAT_SPEED_LIT : BOAT_SPEED_DARK;
      b.runSeconds += dt;
      if (!b.lit) b.darkSeconds += dt;
      b.darkShare = b.darkSeconds / b.runSeconds;
      b.s += b.speed * dt;
      // leeway: the crosswind component sets an unlit boat off the fairway; lit, it steers back
      const cross = (wind.toVector.x * p.nx + wind.toVector.z * p.nz) * wind.speedKt;
      if (b.lit) b.offset *= Math.max(0, 1 - dt * 0.25);
      else b.offset += cross * SET_RATE * dt;
      b.x = p.x + p.nx * b.offset;
      b.z = p.z + p.nz * b.offset;
      b.headingDeg = (Math.atan2(p.dx, -p.dz) / DEG + 360) % 360;
      b.reefM = nearestReef(b.x, b.z);
      if (b.reefM < 4) {
        b.state = 'aground';
        events.push({ boat: b, kind: 'aground' });
      } else if (b.s >= length) {
        b.state = 'home';
        events.push({ boat: b, kind: 'home' });
      }
    }
    return events;
  }

  /** Seconds a boat still needs at lit speed to reach the pier. */
  function secondsToHome(b) {
    return Math.max(0, length - b.s) / BOAT_SPEED_LIT;
  }

  return { boats, length, step, secondsToHome, nearestReef };
}
