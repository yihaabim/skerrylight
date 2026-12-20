// The campaign's scope, counted from the sortie files themselves so the strip on the cover can
// only say what is built: sorties, lighthouses, boats, channel marks, goals and damage zones.
import { SURFACES } from '../systems/damageModel.js';

export function campaignScope(sorties) {
  const lights = new Set();
  const islands = new Set();
  let boats = 0;
  let marks = 0;
  let goals = 0;
  for (const s of sorties) {
    for (const l of s.lights ?? []) lights.add(l.name);
    for (const i of s.islands ?? []) islands.add(i.name);
    boats += (s.boats ?? []).length;
    marks += (s.channel?.path ?? []).filter((p) => p.mark).length;
    goals += s.goals.length;
  }
  const counts = { sorties: sorties.length, lights: lights.size, islands: islands.size, boats, marks, goals, zones: SURFACES.length };
  return {
    counts,
    strip: `${counts.sorties} SORTIES · ${counts.lights} LIGHTHOUSES · ${counts.islands} ISLANDS · ${counts.boats} BOATS · ${counts.marks} MARKS · ${counts.goals} GOALS · ${counts.zones} DAMAGE ZONES`,
  };
}
