// Small math helpers shared by the flight model, the fire and the HUD.

export const DEG = Math.PI / 180;

export function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

export function lerp(a, b, t) {
  return a + (b - a) * t;
}

export function smoothstep(e0, e1, x) {
  const t = clamp((x - e0) / (e1 - e0), 0, 1);
  return t * t * (3 - 2 * t);
}

/** Wrap an angle in degrees into [0, 360). */
export function wrap360(deg) {
  return ((deg % 360) + 360) % 360;
}

/** Signed smallest difference b - a in degrees, in (-180, 180]. */
export function angleDiff(a, b) {
  let d = wrap360(b - a);
  if (d > 180) d -= 360;
  return d;
}

/** Compass bearing in degrees (0 = north = -z, 90 = east = +x) from (x0,z0) to (x1,z1). */
export function bearingTo(x0, z0, x1, z1) {
  return wrap360(Math.atan2(x1 - x0, -(z1 - z0)) / DEG);
}

export function dist2d(x0, z0, x1, z1) {
  return Math.hypot(x1 - x0, z1 - z0);
}

/** Exponential approach of `current` toward `target` at `rate` per second. */
export function approach(current, target, rate, dt) {
  return target + (current - target) * Math.exp(-rate * dt);
}
