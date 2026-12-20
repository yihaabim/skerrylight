// Relighting a dark light: land in its lee, taxi to the keeper's mark (an amber buoy 40 m off
// the landing stage) and hold there under 8 kt for 6 seconds while the crew jumps the gap,
// restarts the lamp and signals. Then the light burns and turns for the rest of the sortie.
import { leeLane } from '../systems/pushOrDivert.js';
import { dist2d } from '../core/mathUtil.js';
import { completeGoal } from '../systems/missionGoals.js';
import { CALLS } from '../systems/radioDirector.js';
import { relightPoints, award } from '../systems/scoreKeeper.js';
import { pushPopup } from '../hud/feedbackPopups.js';

export const ASHORE_SECONDS = 6;
export const MARK_RADIUS_M = 45;
export const MARK_MAX_KT = 8;

/** Step the relight: returns the light relit this tick, or null. */
export function stepRelight(session, dt) {
  const ac = session.aircraft;
  session.relight = session.relight ?? { light: null, held: 0 };
  const r = session.relight;
  if (!ac.onWater) {
    r.light = null;
    r.held = 0;
    return null;
  }
  const dark = session.lights.find((l) => !l.lit && l.lee && dist2d(ac.x, ac.z, leeLane(l).mark.x, leeLane(l).mark.z) < MARK_RADIUS_M);
  if (!dark || ac.speedKt > MARK_MAX_KT) {
    r.held = Math.max(0, r.held - dt * 2);
    r.light = dark ?? null;
    return null;
  }
  r.light = dark;
  r.held += dt;
  if (r.held < ASHORE_SECONDS) return null;
  dark.relight();
  r.held = 0;
  const t = session.time;
  completeGoal(session.goals, dark.id, t, 'burning');
  const pts = award(session, relightPoints(ASHORE_SECONDS));
  const legs = dark.covers.map((c) => c + 1).join('–');
  session.radio.say(...CALLS.relit(dark.name, legs), t);
  pushPopup(session, `${dark.name} · RELIT`, `covers legs ${legs} · +${pts}`, '#ffe9a0');
  session.lastEvent = `${dark.name} relit from its lee`;
  return dark;
}
