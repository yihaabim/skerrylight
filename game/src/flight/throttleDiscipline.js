// Throttle and turn discipline: the scoop lane and the drop band reward a pilot who holds speed
// in the window, wings level and power smooth. Discipline builds a streak multiplier on drops.

export const WINDOW_LABELS = ['ROUGH', 'STEADY', 'SMOOTH', 'ON THE NUMBERS'];

export function createDiscipline() {
  return { score: 0, streak: 0, multiplier: 1, lastThrottle: 0.7, smoothTime: 0, label: 'STEADY' };
}

/**
 * Update once per tick. `inWindow` = speed inside the window the task asks for (scoop or drop),
 * bank in degrees, throttle 0..1.
 */
export function updateDiscipline(d, { throttle, bankDeg, inWindow, dt }) {
  const jerk = Math.abs(throttle - d.lastThrottle) / Math.max(dt, 1e-3);
  d.lastThrottle = throttle;
  const smooth = jerk < 0.6 && Math.abs(bankDeg) < 30;
  if (smooth && inWindow) d.smoothTime += dt;
  else if (!smooth) d.smoothTime = Math.max(0, d.smoothTime - dt * 3);
  const level = d.smoothTime > 20 ? 3 : d.smoothTime > 9 ? 2 : d.smoothTime > 3 ? 1 : 0;
  d.label = WINDOW_LABELS[level];
  d.multiplier = 1 + level * 0.5;
  return d;
}

/** Turn coordination: the ball. Positive = slipping right. */
export function slipBall(bankDeg, turnRateDegS, speedMs) {
  const ideal = (Math.atan((turnRateDegS * Math.PI / 180) * speedMs / 9.81) * 180) / Math.PI;
  return Math.max(-1, Math.min(1, (bankDeg - ideal) / 15));
}
