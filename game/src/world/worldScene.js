// Assembles one sortie's world: the storm light and haze, the skerries and the sea, the reef
// and the marks of the Sound, Caird's harbour and strip, the lighthouses, THE MORRAN's cloud
// wall, the boats and PETREL 4 with its lamp — and keeps the live parts moving each frame.
import * as THREE from 'three';
import { PALETTES } from './stormPalette.js';
import { createCoast } from './coastHeight.js';
import { buildIslandMesh } from './islandMesh.js';
import { buildSkyDome, buildDistantIsles, sunDirection } from './horizonDome.js';
import { buildAirstrip } from './airstrip.js';
import { buildHarbourVillage } from './harbourVillage.js';
import { buildSeaSurface } from '../sea/seaSurface.js';
import { placeReefs, buildReefRocks } from '../sea/reefRocks.js';
import { buildChannelMarks } from '../sea/channelMarks.js';
import { buildLighthouse } from '../lights/lighthouseTower.js';
import { buildLeeLanes } from '../lights/leeLaneBuoys.js';
import { buildMorranWall } from '../storm/morranWall.js';
import { buildFishingBoat } from '../fleet/fishingBoat.js';
import { buildPetrelModel } from '../aircraft/petrelModel.js';
import { buildLampBeam } from '../beam/lampBeamMesh.js';
import { DEG } from '../core/mathUtil.js';

export function buildWorld(def, wind) {
  const palette = PALETTES[def.palette];
  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog(palette.fog, palette.fogNear, palette.fogFar);
  scene.add(buildSkyDome(palette));
  scene.add(buildDistantIsles(palette, def.terrain.seed));

  const sun = new THREE.DirectionalLight(palette.sun, palette.sunIntensity);
  sun.position.copy(sunDirection(palette)).multiplyScalar(5000);
  scene.add(sun);
  scene.add(new THREE.HemisphereLight(palette.hemiSky, palette.hemiGround, palette.hemiIntensity));

  const coast = createCoast(def);
  scene.add(buildIslandMesh(coast, palette).mesh);
  const sea = buildSeaSurface(coast, palette);
  scene.add(sea.mesh);
  const reefs = placeReefs(def);
  scene.add(buildReefRocks(reefs, palette));
  const marks = buildChannelMarks(def);
  scene.add(marks.group);
  if (def.airstrip) scene.add(buildAirstrip(coast, wind));
  scene.add(buildHarbourVillage(def, coast));
  const lights = def.lights.map((l) => buildLighthouse(l, coast));
  for (const l of lights) scene.add(l.group);
  const leeLanes = buildLeeLanes(lights);
  scene.add(leeLanes.group);
  const storm = buildMorranWall(palette);
  scene.add(storm.group);

  const boatMeshes = def.boats.map((b) => {
    const m = buildFishingBoat(b.hull);
    m.visible = false;
    scene.add(m);
    return m;
  });

  const aircraft = buildPetrelModel();
  aircraft.rotation.order = 'YXZ';
  scene.add(aircraft);
  const beam = buildLampBeam();
  scene.add(beam.group);

  /** Move everything that lives: sea, storm, light heads, boats and the lamp's beam. */
  function refresh(time, session) {
    sea.update(time, 0.35 + 0.65 * (session.galeSeverity ?? 0.3));
    const near = session.gale.lineNear(session.aircraft.x, session.aircraft.z);
    storm.place(near.x, near.z, session.gale.towardDeg, session.aircraft.x, session.aircraft.z);
    storm.update(time, session.flash);
    for (const l of lights) l.update(time);
    leeLanes.update(time);
    session.fleet.boats.forEach((b, k) => {
      const m = boatMeshes[k];
      m.visible = b.state === 'running' || b.state === 'aground';
      m.position.set(b.x, b.state === 'aground' ? -0.8 : 0, b.z);
      m.rotation.set(0, Math.PI - b.headingDeg * DEG, b.state === 'aground' ? 0.25 : Math.sin(time * 1.3 + k) * 0.06);
    });
    const ac = session.aircraft;
    const lamp = session.lamp;
    const off = aircraft.userData.lampOffset.clone().applyQuaternion(aircraft.quaternion);
    beam.group.visible = lamp.on;
    if (lamp.on) beam.place(ac.x + off.x, ac.y + off.y, ac.z + off.z, lamp.poolX, 0, lamp.poolZ, lamp.target ? lamp.strength : 0.35);
  }

  return { scene, palette, coast, terrain: coast, sea, reefs, marks, lights, storm, boatMeshes, aircraft, beam, sun, refresh };
}
