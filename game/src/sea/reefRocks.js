// The reef: black rocks breaking the surface either side of the Sorrow Sound, each with a
// collar of white water. Placed from the sortie seed so every run has the same reef; the boat
// pilotage reads the same list to know how close a drifting boat is to striking.
import * as THREE from 'three';
import { makeRng } from '../core/seededRandom.js';
import { pointOnPath } from './channelPath.js';
import { glowTexture } from '../world/glowTexture.js';

export function placeReefs(def) {
  const rng = makeRng(def.seed + 71);
  const reefs = [];
  const count = def.channel.reefs ?? 60;
  for (let k = 0; k < count; k++) {
    const t = 0.04 + rng.next() * 0.92;
    const p = pointOnPath(def.channel.path, t);
    const side = rng.next() < 0.5 ? -1 : 1;
    const off = 110 + Math.pow(rng.next(), 1.6) * 380;
    reefs.push({ x: p.x + p.nx * off * side, z: p.z + p.nz * off * side, r: 6 + rng.next() * 16 });
  }
  return reefs;
}

export function buildReefRocks(reefs, palette) {
  const group = new THREE.Group();
  const rock = new THREE.InstancedMesh(new THREE.DodecahedronGeometry(1, 0), new THREE.MeshLambertMaterial({ color: palette.rock, flatShading: true }), reefs.length * 3);
  const foam = new THREE.InstancedMesh(
    new THREE.PlaneGeometry(4, 4).rotateX(-Math.PI / 2),
    new THREE.MeshBasicMaterial({ color: palette.foam, map: glowTexture(), transparent: true, opacity: 0.6, depthWrite: false }),
    reefs.length,
  );
  const m = new THREE.Matrix4();
  const q = new THREE.Quaternion();
  const e = new THREE.Euler();
  let n = 0;
  reefs.forEach((r, k) => {
    for (let s = 0; s < 3; s++) {
      const a = k * 2.4 + s * 2.1;
      const rr = r.r * (s === 0 ? 1 : 0.55);
      e.set(a, a * 1.3, a * 0.7);
      q.setFromEuler(e);
      m.compose(new THREE.Vector3(r.x + Math.cos(a) * r.r * 0.8 * (s > 0), -rr * 0.35, r.z + Math.sin(a) * r.r * 0.8 * (s > 0)), q, new THREE.Vector3(rr, rr * 0.75, rr));
      rock.setMatrixAt(n++, m);
    }
    m.compose(new THREE.Vector3(r.x, 0.15, r.z), new THREE.Quaternion(), new THREE.Vector3(r.r * 1.3, 1, r.r * 1.3));
    foam.setMatrixAt(k, m);
  });
  group.add(rock, foam);
  return group;
}
