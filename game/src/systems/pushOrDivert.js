// The push-or-divert decision: stay on the boats with the lamp (PUSH ON), or break off to land
// at a dark light's lee, put the crew on the rock and relight it (DIVERT) so its beam carries
// its legs of the Sound for every boat after. The card shows exactly what each costs — seconds
// the boats spend dark, metres they set toward the reef, fuel on landing — by running the
// fuel planner and the boats' own leeway on each choice. Keys 1 and 2 pick.
import { fromKnots } from '../core/units.js';
import { dist2d } from '../core/mathUtil.js';
import { landingFuel, ORBIT_THROTTLE } from './fuelPlanner.js';
import { BOAT_SPEED_LIT, SET_RATE } from '../fleet/boatPilotage.js';
import { pointAtDistance } from '../sea/channelPath.js';

export const RELIGHT_SECONDS = 80;
export const LANE_LENGTH_M = 420; // approach, touchdown, taxi to the keeper's mark, 6 s ashore, take-off

/** The lee landing lane for a dark light: where PETREL 4 lands to put the crew ashore. */
export function leeLane(light) {
  // the lee is downwind of the rock: land into the wind (lee.headingDeg) and stop at the mark,
  // lee.offset metres off the light, clear of the island
  const back = ((light.lee.headingDeg + 180) * Math.PI) / 180;
  const ux = Math.sin(back);
  const uz = -Math.cos(back);
  const mark = { x: light.x + ux * light.lee.offset, z: light.z + uz * light.lee.offset };
  const touchdown = { x: mark.x + ux * LANE_LENGTH_M, z: mark.z + uz * LANE_LENGTH_M };
  return { headingDeg: light.lee.headingDeg, mark, touchdown };
}

/** Metres a boat sets toward the reef in `seconds` of darkness, and the clearance it has. */
function leeway(session, boat, seconds) {
  const p = pointAtDistance(session.def.channel.path, boat.s);
  const cross = Math.abs((session.wind.toVector.x * p.nx + session.wind.toVector.z * p.nz) * session.wind.speedKt);
  return { metres: cross * SET_RATE * seconds, clearance: Math.max(0, boat.reefM) };
}

function boatsLeft(session) {
  return session.fleet.boats.filter((b) => b.state === 'running' || b.state === 'waiting');
}

/** Seconds until the last boat is home if every boat runs lit from now. */
function escortSeconds(session) {
  let worst = 0;
  for (const b of boatsLeft(session)) {
    const wait = Math.max(0, b.startAt - session.time);
    worst = Math.max(worst, wait + session.fleet.secondsToHome(b));
  }
  return worst;
}

export function decisionOptions(session) {
  const ac = session.aircraft;
  const strip = session.def.airstrip;
  const left = boatsLeft(session);
  const running = left.filter((b) => b.state === 'running');
  const dark = session.lights.find((l) => !l.lit && l.lee);
  const homeM = (x, z) => dist2d(x, z, strip.x, strip.z);
  const escortS = escortSeconds(session);

  // PUSH ON: the lamp works one boat at a time; the others in dark legs set while they wait
  const pushWorst = running.slice(1).reduce((w, b) => {
    const l = leeway(session, b, Math.min(escortS, session.fleet.secondsToHome(running[0])));
    return !w || l.clearance - l.metres < w.clearance - w.metres ? l : w;
  }, null);
  const pushFuel = landingFuel(ac.fuelKg, [{ seconds: escortS, throttle: ORBIT_THROTTLE }, { distM: homeM(session.def.channel.path.at(-1).x, session.def.channel.path.at(-1).z) }]);
  const options = [
    {
      key: '1',
      label: 'PUSH ON',
      what: `lamp ${left.length} boat${left.length === 1 ? '' : 's'} home · ${Math.round(escortS / 60)} min`,
      darkSec: 0,
      setM: pushWorst ? Math.round(pushWorst.metres) : 0,
      clearM: pushWorst ? Math.round(pushWorst.clearance) : 0,
      landKg: Math.round(pushFuel.landKg),
      marginKg: Math.round(pushFuel.marginKg),
      safe: pushFuel.safe && (!pushWorst || pushWorst.metres < pushWorst.clearance),
    },
  ];
  if (dark) {
    const lane = leeLane(dark);
    const toLee = dist2d(ac.x, ac.z, lane.touchdown.x, lane.touchdown.z);
    const darkSec = toLee / fromKnots(130) + RELIGHT_SECONDS;
    const worst = running.reduce((w, b) => {
      const l = leeway(session, b, darkSec);
      return !w || l.clearance - l.metres < w.clearance - w.metres ? l : w;
    }, null);
    // once relit, its legs need no lamp: the escort only covers what the lights do not
    const covered = dark.covers.length / (session.def.channel.path.length - 1);
    const after = escortS * (1 - covered);
    const fuel = landingFuel(ac.fuelKg, [{ distM: toLee }, { seconds: RELIGHT_SECONDS, throttle: 0.45 }, { seconds: after, throttle: ORBIT_THROTTLE }, { distM: homeM(lane.mark.x, lane.mark.z) }]);
    options.push({
      key: '2',
      label: `DIVERT · ${dark.name}`,
      what: `boats dark ${Math.round(darkSec)} s · then lit legs ${dark.covers.map((c) => c + 1).join('–')}`,
      darkSec: Math.round(darkSec),
      setM: worst ? Math.round(worst.metres) : 0,
      clearM: worst ? Math.round(worst.clearance) : 0,
      landKg: Math.round(fuel.landKg),
      marginKg: Math.round(fuel.marginKg),
      safe: fuel.safe && (!worst || worst.metres < worst.clearance),
      light: dark,
    });
  }
  for (const o of options) o.selected = session.plan === o.key;
  return { options, escortS, boatsLeft: left.length };
}

/** Pick option by key; the choice sets the next waypoint the HUD bugs. */
export function choosePlan(session, key) {
  const opt = decisionOptions(session).options.find((o) => o.key === key);
  if (!opt) return null;
  session.plan = key;
  return opt;
}

export { BOAT_SPEED_LIT };
