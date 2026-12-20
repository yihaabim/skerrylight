// Caird Harbour: the fishing village the boats are running for, its kirk, and the stone pier
// with lamps on its head. Built from merged boxes and roofs so the whole village is one draw.
import * as THREE from 'three';
import { mergeGeometries, paintGeometry } from './geometryMerge.js';
import { makeRng } from '../core/seededRandom.js';

const WALLS = [0xe8dcc4, 0xd9c7a8, 0xc8d4d8, 0xe4c8a8, 0xf0e8d8];
const ROOFS = [0x9a3a2e, 0x5a4a44, 0x3e5a6a, 0x8a5a2e];

function house(x, y, z, w, d, rot, wall, roofC) {
  const body = new THREE.BoxGeometry(w, 6, d).toNonIndexed();
  body.translate(0, 3, 0);
  paintGeometry(body, wall);
  const roof = new THREE.CylinderGeometry(w * 0.72, w * 0.72, d + 1, 3, 1).toNonIndexed();
  roof.rotateX(Math.PI / 2);
  roof.rotateZ(Math.PI / 2 + Math.PI / 6 - Math.PI / 6);
  roof.scale(1, 0.55, 1);
  roof.translate(0, 6 + w * 0.2, 0);
  paintGeometry(roof, roofC);
  for (const g of [body, roof]) {
    g.rotateY(rot);
    g.translate(x, y, z);
  }
  return [body, roof];
}

export function buildHarbourVillage(def, terrain) {
  const group = new THREE.Group();
  if (def.town) {
    const rng = makeRng(def.terrain.seed + 313);
    const parts = [];
    const t = def.town;
    for (let n = 0; n < t.houses; n++) {
      const a = rng.next() * Math.PI * 2;
      const r = Math.sqrt(rng.next()) * t.radius * 0.7;
      const x = t.x + Math.cos(a) * r;
      const z = t.z + Math.sin(a) * r;
      const y = terrain.heightAt(x, z) - 0.5;
      if (y < 2) continue;
      parts.push(...house(x, y, z, 9 + rng.next() * 5, 12 + rng.next() * 6, rng.next() * Math.PI, rng.pick(WALLS), rng.pick(ROOFS)));
    }
    const spire = new THREE.ConeGeometry(3, 18, 4).toNonIndexed();
    spire.translate(t.x, terrain.heightAt(t.x, t.z) + 20, t.z);
    paintGeometry(spire, 0x5a4a44);
    const nave = new THREE.BoxGeometry(10, 12, 22).toNonIndexed();
    nave.translate(t.x, terrain.heightAt(t.x, t.z) + 6, t.z);
    paintGeometry(nave, 0xf2ead8);
    parts.push(spire, nave);
    const mesh = new THREE.Mesh(mergeGeometries(parts), new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true }));
    mesh.geometry.computeVertexNormals();
    group.add(mesh);
  }
  if (def.pier) {
    const P = def.pier;
    const parts = [];
    const pier = new THREE.BoxGeometry(14, 4, P.length).toNonIndexed();
    pier.translate(0, 1, -P.length / 2);
    paintGeometry(pier, 0x8a8478);
    parts.push(pier);
    for (let k = 0; k < 2; k++) {
      const post = new THREE.CylinderGeometry(0.5, 0.5, 9, 5).toNonIndexed();
      post.translate(k ? 5 : -5, 7, -P.length + 3);
      paintGeometry(post, 0x2a2a2a);
      parts.push(post);
    }
    const g = mergeGeometries(parts);
    g.rotateY(-(P.headingDeg * Math.PI) / 180);
    g.translate(P.x, 0, P.z);
    const mesh = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true }));
    mesh.geometry.computeVertexNormals();
    group.add(mesh);
  }
  return group;
}
