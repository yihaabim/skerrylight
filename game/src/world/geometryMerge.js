// Merge non-indexed BufferGeometries that share the same attributes into one, so a tree, a
// house or the airframe draws in a single call.
import * as THREE from 'three';

export function mergeGeometries(list) {
  const names = Object.keys(list[0].attributes);
  const merged = new THREE.BufferGeometry();
  for (const name of names) {
    const itemSize = list[0].attributes[name].itemSize;
    let total = 0;
    for (const g of list) total += g.attributes[name].count * itemSize;
    const out = new Float32Array(total);
    let offset = 0;
    for (const g of list) {
      const src = g.attributes[name].array;
      out.set(src, offset);
      offset += src.length;
    }
    merged.setAttribute(name, new THREE.BufferAttribute(out, itemSize));
  }
  merged.computeBoundingSphere();
  return merged;
}

/** Give every vertex of a geometry one colour (for merged, vertex-coloured models). */
export function paintGeometry(geo, hex) {
  const c = new THREE.Color(hex);
  const n = geo.attributes.position.count;
  const arr = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    arr[i * 3] = c.r;
    arr[i * 3 + 1] = c.g;
    arr[i * 3 + 2] = c.b;
  }
  geo.setAttribute('color', new THREE.BufferAttribute(arr, 3));
  return geo;
}
