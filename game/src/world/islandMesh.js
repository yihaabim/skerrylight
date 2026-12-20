// The skerries as faceted low-poly rock: sand and shingle at the tideline, salt grass on the
// tops, dark rock on the cliffs. Below the sea the same mesh shades to the seabed so the shallow
// reefs read through the water.
import * as THREE from 'three';
import { MAP_HALF, GRID } from './coastHeight.js';
import { smoothstep } from '../core/mathUtil.js';

export function buildIslandMesh(coast, palette) {
  const geo = new THREE.PlaneGeometry(MAP_HALF * 2, MAP_HALF * 2, GRID, GRID);
  geo.rotateX(-Math.PI / 2);
  const pos = geo.attributes.position;
  const colors = new Float32Array(pos.count * 3);
  const c = new THREE.Color();
  const grass = new THREE.Color(palette.grass);
  const heath = new THREE.Color(palette.heath);
  const rock = new THREE.Color(palette.rock);
  const sand = new THREE.Color(palette.sand);
  const bed = new THREE.Color(palette.seabed);
  for (let v = 0; v < pos.count; v++) {
    const x = pos.getX(v);
    const z = pos.getZ(v);
    const h = coast.heightAt(x, z);
    pos.setY(v, h);
    const slope = coast.slopeAt(x, z);
    c.copy(grass).lerp(heath, smoothstep(30, 120, h) * 0.8);
    c.lerp(rock, smoothstep(0.35, 0.85, slope));
    c.lerp(sand, smoothstep(5, 0.5, h) * (1 - smoothstep(0.5, 0.9, slope)));
    if (h < 0) c.copy(sand).lerp(bed, smoothstep(-1, -14, h));
    const jitter = (Math.sin(x * 0.021) * Math.cos(z * 0.019) + Math.sin(x * 0.047 + z * 0.039)) * 0.03;
    c.offsetHSL(0, 0, jitter);
    colors[v * 3] = c.r;
    colors[v * 3 + 1] = c.g;
    colors[v * 3 + 2] = c.b;
  }
  geo.computeVertexNormals();
  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  const mesh = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true }));
  return { mesh };
}
