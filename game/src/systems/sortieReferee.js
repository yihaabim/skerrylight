// The referee: one tick of everything that is not flying — the wind and the Morran move, the
// lamp picks its boat, the boats run or set in the dark, and every arrival, grounding and
// change of light becomes a goal, points, a radio call, a popup and the LAST line.
import { updateLamp, lampLights } from '../beam/keeperLamp.js';
import { updateDiscipline } from '../flight/throttleDiscipline.js';
import { completeGoal, failGoal } from './missionGoals.js';
import { CALLS } from './radioDirector.js';
import { boatHomePoints, award } from './scoreKeeper.js';
import { pushPopup } from '../hud/feedbackPopups.js';
import { C } from '../hud/hudTheme.js';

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
  updateLamp(session.lamp, ac, session.fleet.boats, dt);
  const before = session.fleet.boats.map((b) => b.lit);
  const events = session.fleet.step(t, dt, session.wind, (b, leg) => lightFor(session, b, leg));
  updateDiscipline(session.discipline, { throttle: ac.throttle, bankDeg: ac.bankDeg, inWindow: lampLights(session.lamp, session.lamp.target), dt });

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
