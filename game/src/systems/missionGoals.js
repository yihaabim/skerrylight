// Sortie goals: each sortie file lists them; this tracks which are done or failed and what
// they are worth, for the goals panel and the debrief.

export function createGoals(def) {
  return def.goals.map((g) => ({ ...g, state: 'open', at: null, detail: '' }));
}

export function completeGoal(goals, id, time, detail = '') {
  const g = goals.find((x) => x.id === id);
  if (!g || g.state !== 'open') return null;
  g.state = 'done';
  g.at = time;
  g.detail = detail;
  return g;
}

export function failGoal(goals, id, time, detail = '') {
  const g = goals.find((x) => x.id === id);
  if (!g || g.state !== 'open') return null;
  g.state = 'failed';
  g.at = time;
  g.detail = detail;
  return g;
}

export function goalPoints(goals) {
  return goals.reduce((sum, g) => sum + (g.state === 'done' ? g.points : 0), 0);
}

export function goalCount(goals) {
  return { done: goals.filter((g) => g.state === 'done').length, total: goals.length };
}
