// The marks of the Sorrow Sound: a red can to port and a green cone to starboard either side
// of the fairway, each on a perch with its own light, and a gate of amber floats between them
// on the mark the next boat needs lit. These are the targets the keeper's lamp works.
import * as THREE from 'three';
import { markDistances, pointAtDistance } from './channelPath.js';
import { glowSprite } from '../world/glowTexture.js';

function buoy(color, cone) {
  const g = new THREE.Group();
  const mat = new THREE.MeshLambertMaterial({ color, flatShading: true });
  const body = new THREE.Mesh(cone ? new THREE.ConeGeometry(2.6, 5, 8) : new THREE.CylinderGeometry(2.2, 2.2, 5, 8), mat);
  body.position.y = 2.5;
  const perch = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.35, 14, 5), new THREE.MeshLambertMaterial({ color: 0x2a2a2a }));
  perch.position.y = 9;
  const lamp = glowSprite(color, 34);
  lamp.position.y = 16.5;
  g.add(body, perch, lamp);
  return g;
}

export function buildChannelMarks(def) {
  const group = new THREE.Group();
  const marks = markDistances(def.channel.path).map((m) => {
    const p = pointAtDistance(def.channel.path, m.s);
    const holder = new THREE.Group();
    holder.position.set(m.x, 0, m.z);
    const half = 70;
    const port = buoy(0xe0402e, false);
    port.position.set(p.nx * -half, 0, p.nz * -half);
    const stbd = buoy(0x3ad07a, true);
    stbd.position.set(p.nx * half, 0, p.nz * half);
    holder.add(port, stbd);
    // the gate of floats, shown on the next mark
    const gate = new THREE.Group();
    for (let k = -5; k <= 5; k++) {
      const f = new THREE.Mesh(new THREE.SphereGeometry(1.6, 8, 6), new THREE.MeshBasicMaterial({ color: 0xffb53a, fog: false }));
      f.position.set(p.nx * k * 12, 0.6, p.nz * k * 12);
      gate.add(f);
    }
    const flare = glowSprite(0xffb53a, 80, 0.8);
    flare.position.y = 8;
    gate.add(flare);
    holder.add(gate);
    group.add(holder);
    return { ...m, dirX: p.dx, dirZ: p.dz, holder, gate, lit: false };
  });

  /** Show the amber gate on the mark the leading unfinished boat is making for. */
  function setNext(index) {
    for (const m of marks) m.gate.visible = m.index === index;
  }
  setNext(-1);
  return { group, marks, setNext };
}
