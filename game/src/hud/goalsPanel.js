// Sortie goals, left side: each with its box, its points and the live detail (cover %, time).
import { C } from './hudTheme.js';
import { panel, text, checkBox } from './panelDrawing.js';

export function drawGoalsPanel(g, m, x, y, w) {
  const rowH = 27;
  const h = 44 + m.goals.length * rowH + 30;
  panel(g, x, y, w, h, { accent: C.amber });
  text(g, `GOALS ${m.goalsDone}/${m.goals.length}`, x + 12, y + 26, { size: 18, weight: 800, color: C.amber });
  text(g, `PAR ${m.par} · T ${m.elapsed}`, x + w - 12, y + 26, { size: 16, weight: 800, color: C.dim, align: 'right' });
  m.goals.forEach((goal, i) => {
    const gy = y + 44 + i * rowH;
    checkBox(g, x + 12, gy, 17, goal.state);
    const color = goal.state === 'done' ? C.dim : goal.state === 'failed' ? C.red : goal.next ? C.text : '#cfd6d8';
    text(g, goal.text, x + 38, gy + 15, { size: 17, weight: goal.next ? 800 : 600, color, maxWidth: w - 100 });
    text(g, `+${goal.points}`, x + w - 12, gy + 15, { size: 16, weight: 800, color: goal.state === 'done' ? C.green : C.amber, align: 'right' });
  });
  const sy = y + 44 + m.goals.length * rowH + 16;
  text(g, `SCORE ${m.score.toLocaleString('en-US')}`, x + 12, sy, { size: 18, weight: 800, color: C.text });
  text(g, `${m.disciplineLabel} ×${m.multiplier.toFixed(1)}`, x + w - 12, sy, { size: 16, weight: 800, color: C.teal, align: 'right' });
  return h;
}
