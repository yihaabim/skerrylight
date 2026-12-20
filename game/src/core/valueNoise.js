// Smooth 2D value noise and fractal sums, the raw material of the Harrow Skerries coast and the sea.
import { hash2 } from './seededRandom.js';

function fade(t) {
  return t * t * (3 - 2 * t);
}

/** Value noise in [0, 1) at (x, y), interpolated between hashed lattice points. */
export function valueNoise(x, y, seed) {
  const xi = Math.floor(x);
  const yi = Math.floor(y);
  const fx = fade(x - xi);
  const fy = fade(y - yi);
  const a = hash2(xi, yi, seed);
  const b = hash2(xi + 1, yi, seed);
  const c = hash2(xi, yi + 1, seed);
  const d = hash2(xi + 1, yi + 1, seed);
  return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy;
}

/** Fractal Brownian motion: octaves of value noise, normalised to [0, 1). */
export function fbm(x, y, seed, octaves = 5, lacunarity = 2.03, gain = 0.5) {
  let sum = 0;
  let amp = 1;
  let norm = 0;
  let fx = x;
  let fy = y;
  for (let i = 0; i < octaves; i++) {
    sum += amp * valueNoise(fx, fy, seed + i * 101);
    norm += amp;
    amp *= gain;
    fx *= lacunarity;
    fy *= lacunarity;
  }
  return sum / norm;
}

/** Ridged noise: sharp crests for mountain spines. */
export function ridged(x, y, seed, octaves = 4) {
  let sum = 0;
  let amp = 0.5;
  let fx = x;
  let fy = y;
  for (let i = 0; i < octaves; i++) {
    const n = 1 - Math.abs(valueNoise(fx, fy, seed + i * 57) * 2 - 1);
    sum += n * n * amp;
    amp *= 0.5;
    fx *= 2.1;
    fy *= 2.1;
  }
  return sum;
}
