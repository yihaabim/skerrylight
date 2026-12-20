// One fixed step of a sortie in play: read the stick, fly (or taxi), check for touchdown and
// crashes, relight, let the referee move the world, and decide when the sortie is over and why.
import { stepFlight } from '../flight/flightModel.js';
import { checkContact, stepOnSurface } from '../landing/surfaceContact.js';
import { stepRelight } from '../landing/relightAshore.js';
import { refereeTick } from '../systems/sortieReferee.js';
import { completeGoal, failGoal } from '../systems/missionGoals.js';
import { award } from '../systems/scoreKeeper.js';
import { record } from '../systems/flightRecorder.js';
import { pushPopup } from '../hud/feedbackPopups.js';
import { C } from '../hud/hudTheme.js';
import { CALLS } from '../systems/radioDirector.js';
import { bingoKg, burnKgPerMin } from '../systems/fuelPlanner.js';
import { totalMassKg, stallSpeedKt } from '../flight/weightAndBalance.js';
import { dist2d } from '../core/mathUtil.js';

/** Advance the sortie by dt. Returns an end record { kind, cause, values } or null. */
export function stepSortie(session, stick, dt) {
  const ac = session.aircraft;
  if (ac.onWater || ac.onGround) {
    const r = stepOnSurface(session, stick, dt);
    if (r === 'airborne') session.lastEvent = `Off the ${ac.onGround ? 'runway' : 'water'} at ${Math.round(ac.speedKt)} kt`;
    if (r === 'beached') return { kind: 'crash', cause: 'terrain', values: { where: 'THE SHORE', aglFt: 0, speedKt: Math.round(ac.speedKt) } };
  } else {
    stepFlight(ac, stick, session.damage, session.wind, dt);
    if (ac.stalled && Math.abs(ac.bankDeg) > 35 && ac.y < 60) {
      return { kind: 'crash', cause: 'stall', values: { speedKt: Math.round(ac.speedKt), bankDeg: Math.round(ac.bankDeg), stallKt: Math.round(stallSpeedKt(totalMassKg(ac), ac.flaps)) } };
    }
    const c = checkContact(session);
    if (c?.kind === 'crash') return c;
    if (c?.kind === 'touchdown') {
      const pts = award(session, c.grade.points);
      pushPopup(session, `${c.grade.verdict} ${c.surface === 'water' ? 'ON THE WATER' : 'ON CAIRD'}`, `${c.grade.sinkFpm} fpm · ${c.grade.speedKt} kt · +${pts}`, c.grade.verdict === 'HARD' ? C.red : C.teal);
      session.lastEvent = `${c.grade.verdict} touchdown, ${c.grade.sinkFpm} fpm`;
      session.landings.push({ ...c.grade, surface: c.surface, time: session.time });
    }
  }
  stepRelight(session, dt);
  refereeTick(session, dt);
  record(session.recorder, session);

  // fuel and bingo
  const strip = session.def.airstrip;
  const homeM = dist2d(ac.x, ac.z, strip.x, strip.z);
  if (!session.bingoCalled && ac.fuelKg <= bingoKg(homeM)) {
    session.bingoCalled = true;
    session.radio.say(...CALLS.bingo(Math.round((ac.fuelKg - 480) / burnKgPerMin(totalMassKg(ac), ac.throttle))), session.time);
  }
  if (ac.fuelKg <= 0 && !ac.onWater && !ac.onGround && ac.y < 8) {
    return { kind: 'crash', cause: 'fuel', values: { miles: `${(homeM / 1852).toFixed(1)} nm` } };
  }
  // the Morran reaches the strip
  if (session.gale.etaTo(strip.x, strip.z) <= 0 && !(ac.onGround && ac.speedKt < 5)) {
    failGoal(session.goals, 'land', session.time, 'Morran');
    return { kind: 'gale', cause: 'gale', values: {} };
  }
  // the gale front at the boats: anyone still out is caught
  for (const b of session.fleet.boats) {
    if (b.state === 'running' && session.gale.distanceTo(b.x, b.z) <= 0) {
      b.state = 'aground';
      failGoal(session.goals, `boat${b.index + 1}`, session.time, 'Morran');
      session.lastEvent = `${b.name} overtaken by the Morran`;
    }
  }
  // down and stopped at Caird: the sortie is complete
  if (ac.onGround && ac.speedKt < 5) {
    const goal = completeGoal(session.goals, 'land', session.time, 'down');
    if (goal) award(session, goal.points);
    const out = session.fleet.boats.some((b) => b.state === 'running' || b.state === 'waiting');
    if (!out) return { kind: 'complete', cause: 'complete', values: {} };
  }
  if (session.fleet.boats.every((b) => b.state === 'home') && !session.allHomeCalled) {
    session.allHomeCalled = true;
    const g = completeGoal(session.goals, 'clean', session.time, 'clean');
    if (g) award(session, g.points);
  }
  return null;
}
