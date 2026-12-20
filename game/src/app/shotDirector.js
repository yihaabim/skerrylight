// Screenshot staging (?shot=): puts a sortie into a known moment by playing the real systems —
// the referee runs the boats, the lamp, the lights and the Morran second by second while a
// simple orbit keeps PETREL 4 over the lead boat — then parks the aircraft and the camera for
// the frame. Nothing on screen is typed in by hand.
import { refereeTick, lightFor } from '../systems/sortieReferee.js';
import { record } from '../systems/flightRecorder.js';
import { pointAtDistance } from '../sea/channelPath.js';
import { DEG } from '../core/mathUtil.js';
import { feet, fromKnots } from '../core/units.js';
import { stepSortie } from './sortieFlow.js';
import { burnKgPerMin } from '../systems/fuelPlanner.js';
import { totalMassKg } from '../flight/weightAndBalance.js';
import { buildDebrief } from '../systems/debriefReport.js';
import { leeLane } from '../systems/pushOrDivert.js';
import { choosePlan } from '../systems/pushOrDivert.js';

/**
 * Fly the lamp as a sound pilot would: work the running boat in the most danger (dark, closest
 * to the reef), holding it 14° right of the nose at 430 m from about 350 ft, low for a bright lamp — inside the lamp's lock.
 */
function escortPilot(session) {
  const ac = session.aircraft;
  const running = session.fleet.boats.filter((b) => b.state === 'running');
  if (!running.length) return;
  const needy = running.filter((b) => !lightFor(session, b, pointAtDistance(session.def.channel.path, b.s).leg) || b.litBy === 'lamp');
  const boat = (needy.length ? needy : running).sort((a, b) => a.reefM - b.reefM)[0];
  const heading = (boat.headingDeg + 180 + 40) % 360;
  // a real pilot's orbit breathes: height and speed wander a little inside the lamp band
  const t = session.time;
  parkLookingAt(session, boat.x, boat.z, heading, 14, 430, (350 + 60 * Math.sin(t / 37) + 25 * Math.sin(t / 11)) / feet(1));
  ac.bankDeg = 20;
  ac.speedKt = 104 + 7 * Math.sin(t / 23 + 1);
  ac.throttle = 0.62;
}

/** Run the referee for `seconds`, escorting, with the flight recorder on. */
export function play(session, seconds, stopWhenDone = false) {
  for (let t = 0; t < seconds; t++) {
    escortPilot(session);
    const ac = session.aircraft;
    ac.fuelKg = Math.max(0, ac.fuelKg - burnKgPerMin(totalMassKg(ac), ac.throttle) / 60);
    refereeTick(session, 1);
    record(session.recorder, session);
    if (stopWhenDone && !session.fleet.boats.some((b) => b.state === 'running' || b.state === 'waiting')) break;
  }
}

/** Park the aircraft `dist` metres from (x, z) so that it sits `offsetDeg` right of the nose. */
function parkLookingAt(session, x, z, headingDeg, offsetDeg, dist, aglM) {
  const ac = session.aircraft;
  const b = (headingDeg + offsetDeg) * DEG;
  ac.x = x - Math.sin(b) * dist;
  ac.z = z + Math.cos(b) * dist;
  ac.y = aglM;
  ac.headingDeg = headingDeg;
}

/**
 * The cover: sortie 2 a quarter of an hour in, flown the way the FIX says — DIVERT took PETREL 4
 * down to relight Varra, then back up to the boats. A boat takes a mark in the lamp, Varra burns
 * ahead on its rock, the left engine is salting up and the Morran is four minutes off the strip.
 */
export function stageCover(session) {
  const ac = session.aircraft;
  ac.fuelKg *= 0.93;
  play(session, 150);
  relightVarra(session);
  Object.assign(ac, { onWater: false, flaps: 0, throttle: 0.62, pitchDeg: 0 });
  choosePlan(session, '1');
  play(session, 240);
  // carry on to the moment a boat takes a mark in the light, so its points are on screen
  const popups = session.popups.length;
  for (let k = 0; k < 240 && session.popups.length === popups; k++) play(session, 1);
  // the boat that just scored is the one the lamp holds in the frame, with the relit light beyond
  const scored = session.popups.at(-1)?.title ?? '';
  const lead = session.fleet.boats.find((b) => b.state === 'running' && scored.endsWith(b.name)) ?? session.fleet.boats.find((b) => b.state === 'running');
  const varra = session.lights.find((l) => l.id === 'varra');
  const toLight = (Math.atan2(varra.x - lead.x, -(varra.z - lead.z)) / DEG + 360) % 360;
  parkLookingAt(session, lead.x, lead.z, (toLight + 13) % 360, 14, 430, 150);
  ac.pitchDeg = -3;
  ac.bankDeg = 14;
  ac.speedKt = 103;
  ac.vsMs = -0.6;
  refereeTick(session, 0.9);
  session.syncAircraftMesh();
  session.flash = 1;
  return { cameraOpts: { back: 46, up: 19, side: 7, lookAhead: 220, lookUp: -62, yawOffset: 3 }, flash: 1 };
}

/** The board, over the hero sortie's world, with sortie 2 selected. */
export function stageBoard(session) {
  stageCover(session);
  return { screen: 'board', selected: 1, cameraOpts: { back: 140, up: 60, side: 30, lookAhead: 600, lookUp: -160, yawOffset: 10 } };
}

/** A neutral stick: hands off, throttle where it is. */
const HANDS_OFF = { pitch: 0, roll: 0, yaw: 0, throttleDelta: 0, waterBrake: false };

/**
 * The relight: DIVERT taken, PETREL 4 landed in Varra's lee and taxied to the keeper's mark;
 * the crew's six seconds ashore run through the real relight step until the light burns.
 */
/** DIVERT to Varra: a real lee-lane touchdown, a taxi to the keeper's mark, and the relight. */
function relightVarra(session) {
  const ac = session.aircraft;
  choosePlan(session, '2');
  const varra = session.lights.find((l) => l.id === 'varra');
  const lane = leeLane(varra);
  // the last feet of the approach down the lee lane: a real touchdown through the contact check
  const a = lane.headingDeg * DEG;
  ac.x = lane.touchdown.x;
  ac.z = lane.touchdown.z;
  ac.y = 1.62;
  ac.headingDeg = lane.headingDeg;
  ac.speedKt = 70;
  ac.pitchDeg = -3.6; // a rushed lee landing in the swell: firm, about 440 fpm
  ac.bankDeg = 0;
  ac.flaps = 2;
  ac.throttle = 0.1;
  for (let k = 0; k < 30 && !ac.onWater; k++) stepSortie(session, HANDS_OFF, 1 / 60);
  // taxied up the lane to the keeper's mark, holding there on the water brake
  ac.x = lane.mark.x + Math.sin(a) * 12;
  ac.z = lane.mark.z - Math.cos(a) * 12;
  ac.speedKt = 2;
  ac.throttle = 0;
  for (let k = 0; k < 60 * 7 && !varra.lit; k++) stepSortie(session, { ...HANDS_OFF, waterBrake: true }, 1 / 60);
  for (let k = 0; k < 60 * 1.5; k++) stepSortie(session, { ...HANDS_OFF, waterBrake: true }, 1 / 60);
}

export function stageRelight(session) {
  play(session, 150);
  relightVarra(session);
  session.flash = 0.7;
  session.syncAircraftMesh();
  return { cameraOpts: { back: 58, up: 5, side: -12, lookAhead: 200, lookUp: 12, yawOffset: -6 } };
}

/**
 * The debrief: sortie 2 flown to its end — escort, DIVERT to relight Varra, escort again, boats
 * home or lost by the real pilotage — then a real approach to Caird RWY 25 through the touchdown grader.
 */
export function stageDebrief(session) {
  const ac = session.aircraft;
  // the sortie as the FIX would fly it: escort, DIVERT to relight Varra, back up to the boats
  play(session, 150);
  relightVarra(session);
  Object.assign(ac, { onWater: false, flaps: 0, throttle: 0.62, pitchDeg: 0 });
  choosePlan(session, '1');
  play(session, 900, true);
  const strip = session.def.airstrip;
  const a = strip.headingDeg * DEG;
  ac.headingDeg = strip.headingDeg;
  ac.x = strip.x - Math.sin(a) * (strip.length / 2 - 60);
  ac.z = strip.z + Math.cos(a) * (strip.length / 2 - 60);
  ac.y = session.world.coast.stripLevel + 2.2;
  ac.speedKt = 78;
  ac.vsMs = -1.1;
  ac.pitchDeg = -2.2;
  ac.bankDeg = 0;
  ac.gearDown = true;
  ac.flaps = 2;
  ac.throttle = 0.3;
  let end = null;
  for (let k = 0; k < 60 * 90 && !end; k++) end = stepSortie(session, { ...HANDS_OFF, waterBrake: ac.onGround }, 1 / 60);
  end = end ?? { kind: 'ended', cause: 'ended', values: {} };
  session.syncAircraftMesh();
  return { screen: 'debrief', debrief: buildDebrief(session, end), cameraOpts: { back: 60, up: 20, side: 20, lookAhead: 100, lookUp: -10 } };
}

/**
 * Short final at Caird: sortie 2 flown to its end as the debrief flies it, then PETREL 4 on a
 * 3° slope two kilometres out for RWY 25 — gear and flaps down, salted engines, the Morran
 * standing over the strip.
 */
export function stageApproach(session) {
  const ac = session.aircraft;
  play(session, 150);
  relightVarra(session);
  Object.assign(ac, { onWater: false, flaps: 0, throttle: 0.62, pitchDeg: 0 });
  choosePlan(session, '1');
  play(session, 900, true);
  const strip = session.def.airstrip;
  const a = strip.headingDeg * DEG;
  const out = strip.length / 2 + 480;
  ac.headingDeg = strip.headingDeg;
  ac.x = strip.x - Math.sin(a) * out;
  ac.z = strip.z + Math.cos(a) * out;
  ac.y = session.world.coast.stripLevel + Math.tan(3 * DEG) * 480;
  Object.assign(ac, { speedKt: 92, pitchDeg: -3, bankDeg: -4, gearDown: true, flaps: 2, throttle: 0.48, vsMs: -2.5 });
  session.lamp.on = false;
  refereeTick(session, 0.5);
  session.syncAircraftMesh();
  return { cameraOpts: { back: 48, up: 13, side: -3, lookAhead: 500, lookUp: -40, yawOffset: 0 } };
}

export const SHOTS = { approach: stageApproach, cover: stageCover, board: stageBoard, relight: stageRelight, debrief: stageDebrief };
void fromKnots;
