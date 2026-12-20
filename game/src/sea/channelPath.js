// The Sorrow Sound as a path: the line the boats steer, from the open sea past each mark to
// the pier head. Gives points and directions along it by fraction or by metres run.

export function pathLength(path) {
  let L = 0;
  for (let k = 1; k < path.length; k++) L += Math.hypot(path[k].x - path[k - 1].x, path[k].z - path[k - 1].z);
  return L;
}

/** Point at metres `s` along the path, with the unit direction (dx, dz) and its normal (nx, nz). */
export function pointAtDistance(path, s) {
  let left = Math.max(0, s);
  for (let k = 1; k < path.length; k++) {
    const a = path[k - 1];
    const b = path[k];
    const L = Math.hypot(b.x - a.x, b.z - a.z);
    if (left <= L || k === path.length - 1) {
      const t = Math.min(1, left / L);
      const dx = (b.x - a.x) / L;
      const dz = (b.z - a.z) / L;
      return { x: a.x + (b.x - a.x) * t, z: a.z + (b.z - a.z) * t, dx, dz, nx: -dz, nz: dx, leg: k - 1 };
    }
    left -= L;
  }
  return null;
}

export function pointOnPath(path, t) {
  return pointAtDistance(path, t * pathLength(path));
}

/** Metres along the path at which each mark sits. */
export function markDistances(path) {
  const out = [];
  let s = 0;
  for (let k = 1; k < path.length; k++) {
    s += Math.hypot(path[k].x - path[k - 1].x, path[k].z - path[k - 1].z);
    if (path[k].mark) out.push({ name: path[k].mark, s, x: path[k].x, z: path[k].z, index: out.length });
  }
  return out;
}
