// The debrief's content: how the sortie ended, every goal with its points, the landing, the boats,
// the score and grade, and one CAUSE → EFFECT → FIX diagnosis — from the crash investigator if it
// ended in a crash, otherwise from the worst thing that happened to a boat or the landing.
import { investigate } from '../landing/crashInvestigator.js';
import { goalPoints, goalCount } from './missionGoals.js';
import { formatClock } from '../core/units.js';
import { BOAT_SPEED_LIT, BOAT_SPEED_DARK } from '../fleet/boatPilotage.js';
import { LAMP } from '../beam/keeperLamp.js';
import { SALT } from './saltIngestion.js';

/** The grade is earned on goals, not on the multiplier: the share of the sortie's goal points won. */
export function gradeLetter(won, available) {
  const r = available ? won / available : 0;
  return r >= 0.9 ? 'S' : r >= 0.75 ? 'A' : r >= 0.55 ? 'B' : r >= 0.35 ? 'C' : 'D';
}

function worstMoment(session) {
  const aground = session.fleet.boats.find((b) => b.state === 'aground');
  if (aground) {
    return {
      title: `${aground.name} LOST`,
      cause: `Ran ${Math.round(aground.darkSeconds)} s of her passage dark and set ${Math.round(Math.abs(aground.offset))} m off the fairway.`,
      effect: `She struck the reef ${Math.round(aground.s)} m up the Sound; the lifeboat took her crew off.`,
      fix: 'Take DIVERT when the card shows a boat setting more than its clearance — a relit light carries those legs for you.',
    };
  }
  const hard = session.landings.find((l) => l.verdict === 'HARD');
  if (hard) {
    return { title: 'HARD TOUCHDOWN', cause: `Met the ${hard.surface} sinking ${hard.sinkFpm} fpm at ${hard.speedKt} kt.`, effect: `The hull took ${hard.hull ? Math.round(hard.hull * 100) : 0}% damage.`, fix: `Flaps 2, 75 kt, and flare until the VS needle reads under ${hard.limit / 2} fpm.` };
  }
  const darkest = [...session.fleet.boats].sort((a, b) => b.darkSeconds - a.darkSeconds)[0];
  if (darkest && darkest.darkSeconds > 30) {
    return { title: `${darkest.name} RAN DARK`, cause: `${Math.round(darkest.darkSeconds)} s of her run without light.`, effect: `She crawled at ${BOAT_SPEED_DARK} m/s instead of ${BOAT_SPEED_LIT}${Math.abs(darkest.offset) >= 1 ? ` and set ${Math.round(Math.abs(darkest.offset))} m toward the reef` : ', and every dark minute brought the Morran closer'}.`, fix: `Orbit tighter and lower: the lamp locks inside ${LAMP.fullRangeM} m and ${LAMP.yawLimitDeg}° of the nose — but under ${SALT.ceilingFt} ft the spray salts the engines.` };
  }
  return { title: 'CLEAN SORTIE', cause: 'Every boat lit, every landing inside the limits.', effect: 'The Sound stayed open.', fix: 'Fly it again faster: the multiplier climbs with smooth power in the lamp band.' };
}

export function buildDebrief(session, end) {
  const g = goalCount(session.goals);
  const available = session.def.goals.reduce((sum, x) => sum + x.points, 0);
  const crashed = end.kind === 'crash' || end.kind === 'gale';
  const diag = crashed ? investigate(end) : worstMoment(session);
  const home = session.fleet.boats.filter((b) => b.state === 'home').length;
  return {
    headline: crashed ? diag.title : end.kind === 'complete' ? 'SORTIE COMPLETE' : 'SORTIE ENDED',
    good: !crashed,
    sortie: session.def,
    time: formatClock(session.time),
    goals: session.goals,
    goalsDone: g.done,
    goalsTotal: g.total,
    goalPoints: goalPoints(session.goals),
    score: session.score,
    grade: gradeLetter(goalPoints(session.goals), available),
    boats: session.fleet.boats.map((b) => ({ name: b.name, state: b.state, dark: Math.round(b.darkSeconds), set: Math.round(Math.abs(b.offset)) })),
    boatsHome: home,
    landing: session.landings.at(-1) ?? null,
    fuelKg: Math.round(session.aircraft.fuelKg),
    lightsLit: session.lights.filter((l) => l.lit).length,
    diag,
    trace: session.recorder.samples,
  };
}
