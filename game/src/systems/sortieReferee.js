// The referee: one tick of everything that is not flying — the wind and the Morran move, the
// lamp picks its boat, the boats run or set in the dark, and every arrival, grounding and
// change of light becomes a goal, points, a radio call, a popup and the LAST line.
import { updateLamp, lampLights } from '../beam/keeperLamp.js';
import { updateDiscipline } from '../flight/throttleDiscipline.js';
import { completeGoal, failGoal } from './missionGoals.js';
import { CALLS } from './radioDirector.js';
import { boatHomePoints, markPoints, award } from './scoreKeeper.js';
import { pushPopup } from '../hud/feedbackPopups.js';
import { C } from '../hud/hudTheme.js';
import { stepSalt } from './saltIngestion.js';

/** Who lights a boat on its leg: the lamp, a lit lighthouse covering the leg, or the harbour lights. */
export function lightFor(session, boat, leg) {
  if (lampLights(session.lamp, boat)) return 'lamp';
  const l = session.lights.find((x) => x.lit && x.covers.includes(leg));
  if (l) return l.name;
  if (leg >= session.def.channel.path.length - 2) return 'harbour';
  return '';
}

export function refereeTick(session, dt) {
  const ac = session.aircraft;
  session.time += dt;
  const t = session.time;
  session.wind.update(t);
  session.gale.update(t);
  session.galeSeverity = session.gale.severityAt(ac.x, ac.z);
  const saltBefore = Math.min(session.damage.leftEngine, session.damage.rightEngine);
  session.spray = stepSalt(session, ac.y - session.world.coast.surfaceAt(ac.x, ac.z), dt);
  const saltAfter = Math.min(session.damage.leftEngine, session.damage.rightEngine);
  if (saltBefore >= 0.85 && saltAfter < 0.85) {
    const side = session.damage.leftEngine < session.damage.rightEngine ? 'LEFT' : 'RIGHT';
    pushPopup(session, `SALT IN THE ${side} ENGINE`, 'spray off the wave tops: climb above 420 ft to save it', C.red);
    session.lastEvent = `${side.toLowerCase()} engine salting up under the Morran`;
  }
  updateLamp(session.lamp, ac, session.fleet.boats, dt);
  const before = session.fleet.boats.map((b) => b.lit);
  const events = session.fleet.step(t, dt, session.wind, (b, leg) => lightFor(session, b, leg));
  updateDiscipline(session.discipline, { throttle: ac.throttle, bankDeg: ac.bankDeg, inWindow: lampLights(session.lamp, session.lamp.target), dt });

  // each channel mark a boat takes: in the light it scores, in the dark it only counts against her
  for (const b of session.fleet.boats) {
    if (b.state !== 'running') continue;
    for (const mk of session.world.marks.marks) {
      if (mk.s > b.s || mk.index <= (b.marksPassed ?? -1)) continue;
      b.marksPassed = mk.index;
      if (!b.lit) continue;
      const pts = award(session, markPoints(session.discipline.multiplier));
      pushPopup(session, `${mk.name} · ${b.name}`, `taken in the ${b.litBy === 'lamp' ? 'lamp' : 'light'} +${pts}`, C.amber);
      session.lastEvent = `${b.name} past ${mk.name} in the ${b.litBy === 'lamp' ? 'lamp' : 'light'}`;
    }
  }

  session.fleet.boats.forEach((b, k) => {
    if (b.state !== 'running') return;
    if (b.lit && !before[k] && b.litBy === 'lamp') {
      const mk = session.world.marks.marks.find((m) => m.s > b.s);
      if (mk) session.radio.say(...CALLS.boatLit(b.name, mk.name, mk.s - b.s), t, 7);
    } else if (!b.lit && before[k] && Math.abs(b.offset) > 2) {
      session.radio.say(...CALLS.boatDark(b.name, Math.abs(b.offset)), t, 7);
    }
  });

  for (const e of events) {
    const b = e.boat;
    if (e.kind === 'home') {
      completeGoal(session.goals, `boat${b.index + 1}`, t, 'home');
      const pts = award(session, boatHomePoints(b, session.discipline.multiplier));
      pushPopup(session, `${b.name} · HOME`, `+${pts}${session.discipline.multiplier > 1 ? ` (×${session.discipline.multiplier.toFixed(1)})` : ''}`, C.teal);
      session.radio.say(...CALLS.boatHome(b.name, t), t);
      session.lastEvent = `${b.name} inside the pier`;
    } else if (e.kind === 'aground') {
      failGoal(session.goals, `boat${b.index + 1}`, t, 'aground');
      failGoal(session.goals, 'clean', t, b.name);
      pushPopup(session, `${b.name} · ON THE REEF`, `set ${Math.round(Math.abs(b.offset))} m off the fairway in the dark`, C.red);
      session.radio.say(...CALLS.aground(b.name), t);
      session.lastEvent = `${b.name} aground: dark ${Math.round(Math.abs(b.offset))} m off`;
    }
  }
  session.radio.update(t);
  return events;
}
