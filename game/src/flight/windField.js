// The wind over the Skerries: ahead of the Morran it backs and strengthens. It has a direction, a
// speed, gusts on a fixed rhythm and scheduled shifts, so a sortie's weather replays exactly.
import { DEG } from '../core/mathUtil.js';
import { fromKnots } from '../core/units.js';

export function createWindField(spec) {
  const wind = {
    fromDeg: spec.fromDeg,
    speedKt: spec.speedKt,
    gustKt: spec.gustKt ?? 0,
    shifts: [...(spec.shifts ?? [])].sort((a, b) => a.at - b.at),
    toVector: { x: 0, z: 0 },
    nextShift: null,
  };

  function refreshVector() {
    const toDeg = wind.fromDeg + 180;
    wind.toVector = { x: Math.sin(toDeg * DEG), z: -Math.cos(toDeg * DEG) };
  }

  /** Advance to sortie time `t` (seconds): apply any shift that has come due. */
  wind.update = function update(t) {
    let next = null;
    for (const s of wind.shifts) {
      if (s.at <= t && !s.done) {
        s.done = true;
        wind.fromDeg = s.fromDeg ?? wind.fromDeg;
        wind.speedKt = s.speedKt ?? wind.speedKt;
      } else if (!s.done && !next) next = s;
    }
    wind.nextShift = next ? { inSeconds: next.at - t, fromDeg: next.fromDeg ?? wind.fromDeg, speedKt: next.speedKt ?? wind.speedKt } : null;
    wind.gustNow = wind.gustKt * (0.5 + 0.5 * Math.sin(t * 0.7) * Math.sin(t * 0.23 + 1.3));
    refreshVector();
  };

  /** Air velocity in m/s the aircraft flies through at time t (gust included). */
  wind.airVelocity = function airVelocity() {
    const ms = fromKnots(wind.speedKt + (wind.gustNow ?? 0));
    return { x: wind.toVector.x * ms, z: wind.toVector.z * ms };
  };

  refreshVector();
  wind.update(0);
  return wind;
}
