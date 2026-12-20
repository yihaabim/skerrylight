// THE MORRAN as a model: a gale front marching across the Skerries along the wind. It knows
// where its line is, how fast it moves, how far it is from any point and when it gets there,
// and how much wind, gust and swell it brings to a point by how close the line is.
import { DEG } from '../core/mathUtil.js';

export function createGaleFront(spec) {
  const front = {
    name: 'THE MORRAN',
    towardDeg: spec.towardDeg, // the way the front travels
    speedMpm: spec.speedMpm,
    startOffset: spec.startOffset, // metres from the map centre along towardDeg at t = 0 (negative = upwind)
    offset: spec.startOffset,
    gustKt: spec.gustKt ?? 38,
  };
  const ux = Math.sin(spec.towardDeg * DEG);
  const uz = -Math.cos(spec.towardDeg * DEG);

  front.update = function update(time) {
    front.offset = spec.startOffset + (spec.speedMpm / 60) * time;
  };

  /** Signed metres from the front to (x, z): positive while the point is still ahead of it. */
  front.distanceTo = function distanceTo(x, z) {
    return x * ux + z * uz - front.offset;
  };

  /** Seconds until the front reaches (x, z); 0 once it has. */
  front.etaTo = function etaTo(x, z) {
    return Math.max(0, front.distanceTo(x, z)) / (spec.speedMpm / 60);
  };

  /** A point on the front line nearest (x, z), for placing the cloud wall. */
  front.lineNear = function lineNear(x, z) {
    const d = front.distanceTo(x, z);
    return { x: x - ux * d, z: z - uz * d };
  };

  /** 0 far ahead of the front, 1 under it: how much of the gale a point feels. */
  front.severityAt = function severityAt(x, z) {
    const d = front.distanceTo(x, z);
    return d <= 0 ? 1 : Math.max(0, 1 - d / 5000);
  };

  front.update(0);
  return front;
}
