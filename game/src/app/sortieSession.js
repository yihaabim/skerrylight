// One sortie in progress: its world, wind, the Morran's front, the boats, the lights, the
// aircraft and its lamp, and every system that scores them, stepped together.
import { buildWorld } from '../world/worldScene.js';
import { createWindField } from '../flight/windField.js';
import { createGaleFront } from '../storm/galeFront.js';
import { createFleet } from '../fleet/boatPilotage.js';
import { createKeeperLamp } from '../beam/keeperLamp.js';
import { createAircraftState } from '../flight/aircraftState.js';
import { DEG } from '../core/mathUtil.js';
import { fromKnots } from '../core/units.js';
import { createDamage } from '../systems/damageModel.js';
import { createGoals } from '../systems/missionGoals.js';
import { createRadio } from '../systems/radioDirector.js';
import { createDiscipline } from '../flight/throttleDiscipline.js';
import { createRecorder } from '../systems/flightRecorder.js';

export function createSortieSession(def) {
  const wind = createWindField(def.wind);
  const world = buildWorld(def, wind);
  const gale = createGaleFront(def.gale);
  const fleet = createFleet(def, world.reefs);
  const aircraft = createAircraftState(def, world.terrain);

  const session = {
    def,
    wind,
    world,
    gale,
    fleet,
    lights: world.lights,
    lamp: createKeeperLamp(),
    plan: '1',
    galeSeverity: 0,
    aircraft,
    time: 0,
    damage: createDamage(),
    goals: createGoals(def),
    radio: createRadio(),
    discipline: createDiscipline(),
    score: 0,
    popups: [],
    lastEvent: '',
    cameraMode: 'chase',
    recorder: createRecorder(),
    landings: [],
  };

  /** Index of the mark the leading running boat is making for, or -1. */
  session.nextMark = function nextMark() {
    const lead = fleet.boats.find((b) => b.state === 'running');
    if (!lead) return -1;
    const m = world.marks.marks.find((mk) => mk.s > lead.s);
    return m ? m.index : -1;
  };

  session.syncAircraftMesh = function syncAircraftMesh() {
    const m = world.aircraft;
    m.position.set(aircraft.x, aircraft.y, aircraft.z);
    m.rotation.set(aircraft.pitchDeg * DEG, -aircraft.headingDeg * DEG, -aircraft.bankDeg * DEG, 'YXZ');
  };

  session.speedMs = () => fromKnots(aircraft.speedKt);
  return session;
}
