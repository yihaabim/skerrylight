// Unit conversions for the cockpit: the sim runs in metres and seconds, the pilot reads knots and feet.

export const MS_TO_KT = 1.943844;
export const M_TO_FT = 3.28084;
export const M_TO_NM = 1 / 1852;

export const knots = (ms) => ms * MS_TO_KT;
export const feet = (m) => m * M_TO_FT;
export const fpm = (ms) => ms * M_TO_FT * 60;
export const fromKnots = (kt) => kt / MS_TO_KT;
export const fromFeet = (ft) => ft / M_TO_FT;

/** "1.4 km" or "640 m" for map distances. */
export function formatDistance(m) {
  return m >= 1000 ? `${(m / 1000).toFixed(1)} km` : `${Math.round(m / 10) * 10} m`;
}

/** "3:07" from seconds. */
export function formatClock(seconds) {
  const s = Math.max(0, Math.round(seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}
