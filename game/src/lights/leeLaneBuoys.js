// The lee lane at each dark light: a line of orange floats down the sheltered water where
// PETREL 4 lands, and the keeper's mark — an amber buoy with a flashing lamp — where it stops
// to put the relight crew on the rock.
import * as THREE from 'three';
import { leeLane } from '../systems/pushOrDivert.js';
import { glowSprite } from '../world/glowTexture.js';

export function buildLeeLanes(lights) {
  const group = new THREE.Group();
  const marks = [];
  for (const l of lights) {
    if (!l.lee) continue;
    const lane = leeLane(l);
    for (let k = 0; k <= 8; k++) {
      const t = k / 8;
      const x = lane.touchdown.x + (lane.mark.x - lane.touchdown.x) * t;
      const z = lane.touchdown.z + (lane.mark.z - lane.touchdown.z) * t;
      for (const side of [-1, 1]) {
        const a = (lane.headingDeg * Math.PI) / 180;
        const f = new THREE.Mesh(new THREE.SphereGeometry(1.4, 8, 6), new THREE.MeshBasicMaterial({ color: 0xff8a2a }));
        f.position.set(x + Math.cos(a) * 24 * side, 0.5, z + Math.sin(a) * 24 * side);
        group.add(f);
      }
    }
    const buoy = new THREE.Group();
    const body = new THREE.Mesh(new THREE.CylinderGeometry(2.4, 2.8, 4, 10), new THREE.MeshLambertMaterial({ color: 0xffb53a }));
    body.position.y = 1.5;
    const lamp = glowSprite(0xffd060, 40);
    lamp.position.y = 6;
    buoy.add(body, lamp);
    buoy.position.set(lane.mark.x, 0, lane.mark.z);
    group.add(buoy);
    marks.push({ light: l, lamp, buoy });
  }
  /** Flash the keeper's marks once a second; hide them once their light burns. */
  function update(time) {
    for (const m of marks) {
      m.buoy.visible = !m.light.lit;
      m.lamp.material.opacity = time % 1 < 0.5 ? 1 : 0.25;
    }
  }
  return { group, update };
}
