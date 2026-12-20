// Sortie points: what a boat brought home, a light relit, a clean reef and a landing are worth.
// Every award goes through here so the HUD, the popups and the debrief show the same arithmetic.

export const POINTS = {
  boatHome: 400, // a boat inside the pier, before the multiplier
  lateCut: 0.5, // a boat that spent more than half its run dark earns half
  relight: 500,
  landingGreaser: 300,
  landingFirm: 180,
  landingHard: 60,
};

/** Points for a boat home: full points, halved if it ran mostly dark, times the discipline multiplier. */
export function boatHomePoints(boat, multiplier) {
  const base = boat.darkShare > 0.5 ? POINTS.boatHome * POINTS.lateCut : POINTS.boatHome;
  return Math.round(base * multiplier);
}

export function relightPoints(secondsAshore) {
  return Math.round(POINTS.relight * (secondsAshore <= 8 ? 1 : 0.8));
}

/** Add points to the session and return them, so callers can show the same number. */
export function award(session, points) {
  session.score += points;
  return points;
}
