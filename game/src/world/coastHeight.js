// The Harrow Skerries height field: open sea at -40 m, islands raised from ragged noise bumps,
// sea level at 0, and a levelled strip on Caird. Flight, the sea colours and the reef checks all
// ask heightAt(); seaAt() says whether a point is open water you can land on.
import { fbm, ridged } from '../core/valueNoise.js';
import { clamp, smoothstep, lerp } from '../core/mathUtil.js';

export const MAP_HALF = 6000; // metres from the centre to the map edge
export const GRID = 240; // height samples per side (25 m cells)
export const SEA_LEVEL = 0;

/** Height of one island at (x, z): a ragged dome with cliffs where it meets the sea. */
function islandHeight(isl, x, z, seed) {
  const dx = x - isl.x;
  const dz = z - isl.z;
  const ang = Math.atan2(dz, dx);
  const ragged = 1 + 0.22 * Math.sin(ang * 3 + isl.x * 0.002) + 0.12 * Math.sin(ang * 7 + isl.z * 0.003) + 0.25 * (fbm(x / 900, z / 900, seed + 5, 3) - 0.5);
  const d = Math.hypot(dx / (isl.rx ?? isl.r), dz / (isl.rz ?? isl.r)) / ragged;
  if (d > 1.4) return -1e9;
  const dome = Math.max(0, 1 - d * d);
  const cliff = smoothstep(1.0, 0.86, d) * (isl.cliff ?? 18);
  const crag = ridged(x / 700, z / 700, seed + 31, 3);
  return -36 + 36 * smoothstep(1.4, 0.98, d) + cliff + isl.h * dome * (0.7 + 0.5 * crag);
}

export function createCoast(def) {
  const seed = def.terrain.seed;
  const islands = def.islands;
  const strip = def.airstrip;
  let stripLevel = 0;
  if (strip) {
    let raw = -40;
    for (const isl of islands) raw = Math.max(raw, islandHeight(isl, strip.x, strip.z, seed));
    stripLevel = strip.level ?? Math.max(8, raw);
  }
  const stripCos = strip ? Math.cos((strip.headingDeg * Math.PI) / 180) : 1;
  const stripSin = strip ? Math.sin((strip.headingDeg * Math.PI) / 180) : 0;

  function stripLocal(x, z) {
    const dx = x - strip.x;
    const dz = z - strip.z;
    return { along: dx * stripSin - dz * stripCos, across: dx * stripCos + dz * stripSin };
  }

  function shapedHeight(x, z) {
    let h = -40 + 6 * fbm(x / 1500, z / 1500, seed, 3);
    for (const isl of islands) h = Math.max(h, islandHeight(isl, x, z, seed));
    if (strip) {
      const { along, across } = stripLocal(x, z);
      const half = strip.length / 2 + 80;
      const ka = smoothstep(half + 200, half, Math.abs(along));
      const kc = smoothstep(160, 50, Math.abs(across));
      if (h > -5) h = lerp(h, stripLevel, ka * kc);
    }
    return h;
  }

  const n = GRID + 1;
  const cell = (MAP_HALF * 2) / GRID;
  const heights = new Float32Array(n * n);
  for (let j = 0; j < n; j++) {
    for (let i = 0; i < n; i++) heights[j * n + i] = shapedHeight(-MAP_HALF + i * cell, -MAP_HALF + j * cell);
  }

  function heightAt(x, z) {
    const fx = clamp((x + MAP_HALF) / cell, 0, GRID - 0.0001);
    const fz = clamp((z + MAP_HALF) / cell, 0, GRID - 0.0001);
    const i = Math.floor(fx);
    const j = Math.floor(fz);
    const tx = fx - i;
    const tz = fz - j;
    const a = heights[j * n + i];
    const b = heights[j * n + i + 1];
    const c = heights[(j + 1) * n + i];
    const d = heights[(j + 1) * n + i + 1];
    return lerp(lerp(a, b, tx), lerp(c, d, tx), tz);
  }

  /** The surface under (x, z): the sea (level 0) or the ground, whichever is higher. */
  function surfaceAt(x, z) {
    return Math.max(SEA_LEVEL, heightAt(x, z));
  }

  /** True where there is at least 3 m of water: deep enough to land a hull on. */
  function seaAt(x, z) {
    return heightAt(x, z) < SEA_LEVEL - 3;
  }

  function onRunway(x, z) {
    if (!strip) return false;
    const { along, across } = stripLocal(x, z);
    // the paved width plus the graded grass shoulders either side
    return Math.abs(along) < strip.length / 2 + 30 && Math.abs(across) < strip.width / 2 + 18;
  }

  function slopeAt(x, z) {
    const e = 15;
    return Math.hypot(heightAt(x + e, z) - heightAt(x - e, z), heightAt(x, z + e) - heightAt(x, z - e)) / (2 * e);
  }

  return { heightAt, surfaceAt, seaAt, onRunway, slopeAt, stripLocal: strip ? stripLocal : null, islands, strip, stripLevel, heights, cell, n };
}
