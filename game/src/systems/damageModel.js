// Damage by surface: the hull (hard water landings, a swell taken wrong), each engine (salt and
// rain ingestion under the Morran), the tip floats (a wing dropped on the water), the tail and
// the lamp itself. Each has a consequence the flight model obeys, so a hit changes the sortie.

export const SURFACES = ['hull', 'leftEngine', 'rightEngine', 'floats', 'tail', 'lamp'];
export const SURFACE_LABEL = { hull: 'HULL', leftEngine: 'L ENG', rightEngine: 'R ENG', floats: 'FLOATS', tail: 'TAIL', lamp: 'LAMP' };

export function createDamage() {
  return { hull: 1, leftEngine: 1, rightEngine: 1, floats: 1, tail: 1, lamp: 1, events: [] };
}

/** Apply `amount` (0..1) of wear to a surface and remember why, for the crash investigator. */
export function hit(damage, surface, amount, cause, time) {
  const before = damage[surface];
  damage[surface] = Math.max(0, before - amount);
  if (amount >= 0.02) damage.events.push({ surface, amount, cause, time, left: damage[surface] });
  return damage[surface];
}

/** Thrust share the engines still give (0..1). */
export function thrustShare(damage) {
  return 0.5 * (0.25 + 0.75 * damage.leftEngine) + 0.5 * (0.25 + 0.75 * damage.rightEngine);
}

/** Yaw pull toward the weak engine, degrees per second. */
export function asymmetricYaw(damage) {
  return (damage.rightEngine - damage.leftEngine) * 6;
}

/** Lamp reach share: a cracked lens throws the light shorter. */
export function lampReach(damage) {
  return 0.55 + 0.45 * damage.lamp;
}

/** Water taken on per second through a sprung hull while afloat, kg. */
export function hullLeakKgPerSec(damage) {
  return damage.hull < 0.8 ? (0.8 - damage.hull) * 60 : 0;
}

/** One line of consequence per surface, for the condition panel. */
export function consequence(damage, surface) {
  const v = damage[surface];
  if (v > 0.92) return 'OK';
  switch (surface) {
    case 'hull':
      return hullLeakKgPerSec(damage) > 0 ? `LEAKS ${Math.round(hullLeakKgPerSec(damage))} KG/S AFLOAT` : 'SPRUNG RIVETS';
    case 'leftEngine':
    case 'rightEngine':
      return `THRUST −${Math.round((1 - (0.25 + 0.75 * v)) * 100)}%`;
    case 'floats':
      return 'NO TAXI IN SWELL';
    case 'tail':
      return 'PITCH SLOW';
    case 'lamp':
      return `REACH −${Math.round((1 - lampReach(damage)) * 100)}%`;
    default:
      return '';
  }
}
