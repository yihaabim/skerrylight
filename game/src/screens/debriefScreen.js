// The debrief: the headline, the goals with their points, the boats with how long each ran dark,
// the landing, a trace of height and lamp from the flight recorder, the score and grade, and the
// CAUSE → EFFECT → FIX panel that says what to do differently. R flies it again, ENTER the board.
import { C } from '../hud/hudTheme.js';
import { panel, text, checkBox, keyCap, wrapText } from '../hud/panelDrawing.js';

function trace(g, samples, x, y, w, h) {
  panel(g, x, y, w, h, { fill: 'rgba(8,13,18,0.85)' });
  text(g, 'FLIGHT RECORDER', x + 12, y + 20, { size: 14, weight: 800, color: C.dim });
  text(g, 'HEIGHT', x + w - 210, y + 20, { size: 14, weight: 800, color: C.text });
  text(g, 'SPEED', x + w - 150, y + 20, { size: 14, weight: 800, color: C.teal });
  text(g, 'LAMP ON A BOAT', x + w - 100, y + 20, { size: 14, weight: 800, color: C.amber });
  if (samples.length < 2) return;
  const t0 = samples[0].t;
  const t1 = samples.at(-1).t || 1;
  const px = (t) => x + 12 + ((t - t0) / Math.max(1, t1 - t0)) * (w - 24);
  const top = y + 30;
  const lampH = 18;
  const graphH = h - 40 - lampH - 6;
  // lamp strip along the bottom: gold where the beam held a boat, brighter the stronger it was
  const bw = Math.max(1, (w - 24) / samples.length + 0.5);
  for (const s of samples) {
    g.fillStyle = s.lamp > 0.45 ? `rgba(255, 196, 92, ${0.35 + 0.6 * Math.min(1, s.lamp)})` : 'rgba(120, 130, 140, 0.18)';
    g.fillRect(px(s.t), y + h - 10 - lampH, bw, lampH);
  }
  const maxY = Math.max(150, ...samples.map((s) => s.y));
  const maxKt = Math.max(140, ...samples.map((s) => s.kt));
  const line = (val, max, color) => {
    g.strokeStyle = color;
    g.lineWidth = 2;
    g.beginPath();
    samples.forEach((s, i) => {
      const py = top + graphH - Math.max(0, Math.min(1, val(s) / max)) * graphH;
      if (i) g.lineTo(px(s.t), py);
      else g.moveTo(px(s.t), py);
    });
    g.stroke();
  };
  line((s) => s.kt, maxKt * 1.1, C.teal);
  line((s) => s.y, maxY * 1.1, C.text);
}

export function drawDebrief(g, d) {
  g.fillStyle = 'rgba(6, 10, 16, 0.72)';
  g.fillRect(0, 0, 1280, 800);
  text(g, `SORTIE ${d.sortie.number} · ${d.sortie.name}`, 60, 70, { size: 24, weight: 800, color: C.amber });
  text(g, d.headline, 60, 128, { size: 64, weight: 800, color: d.good ? '#fff1c8' : C.red });
  text(g, `T ${d.time} · ${d.boatsHome}/${d.boats.length} BOATS HOME · ${d.lightsLit} ${d.lightsLit === 1 ? 'LIGHT' : 'LIGHTS'} BURNING · ${d.fuelKg} KG FUEL LEFT`, 62, 160, { size: 20, weight: 700, color: C.text });
  // grade
  panel(g, 1040, 44, 180, 150, { accent: C.amber });
  text(g, 'GRADE', 1130, 76, { size: 18, weight: 800, color: C.dim, align: 'center' });
  text(g, d.grade, 1130, 150, { size: 84, weight: 800, color: '#fff1c8', align: 'center' });
  text(g, `${d.score.toLocaleString('en-US')} PTS`, 1130, 182, { size: 20, weight: 800, color: C.amber, align: 'center' });
  // goals
  panel(g, 60, 190, 440, 44 + d.goals.length * 30, { accent: C.amber });
  text(g, `GOALS ${d.goalsDone}/${d.goalsTotal}`, 76, 220, { size: 20, weight: 800, color: C.amber });
  d.goals.forEach((goal, i) => {
    const gy = 236 + i * 30;
    checkBox(g, 76, gy, 18, goal.state);
    text(g, goal.text, 104, gy + 15, { size: 18, weight: 700, color: goal.state === 'failed' ? C.red : C.text, maxWidth: 300 });
    text(g, goal.state === 'done' ? `+${goal.points}` : goal.state === 'failed' ? 'FAILED' : '—', 484, gy + 15, { size: 17, weight: 800, color: goal.state === 'done' ? C.green : goal.state === 'failed' ? C.red : C.faint, align: 'right' });
  });
  // boats
  const by = 250 + d.goals.length * 30;
  panel(g, 60, by, 440, 40 + d.boats.length * 26, { accent: C.teal });
  text(g, 'BOATS', 76, by + 26, { size: 18, weight: 800, color: C.teal });
  d.boats.forEach((b, i) => {
    const yy = by + 52 + i * 26;
    text(g, b.name, 76, yy, { size: 17, weight: 800, color: C.text });
    text(g, b.state.toUpperCase(), 230, yy, { size: 16, weight: 800, color: b.state === 'home' ? C.green : b.state === 'aground' ? C.red : C.dim });
    text(g, `dark ${b.dark} s · set ${b.set} m`, 484, yy, { size: 16, weight: 700, color: C.dim, align: 'right' });
  });
  // diagnosis
  panel(g, 540, 214, 680, 252, { accent: d.good ? C.teal : C.red, edge: d.good ? 'rgba(69,212,224,0.5)' : 'rgba(255,79,58,0.6)' });
  text(g, d.diag.title, 562, 250, { size: 26, weight: 800, color: d.good ? C.teal : C.red });
  const rows = [['CAUSE', d.diag.cause, C.amber], ['EFFECT', d.diag.effect, C.text], ['FIX →', d.diag.fix, C.green]];
  rows.forEach(([k, v, col], i) => {
    const ry = 296 + i * 52;
    text(g, k, 562, ry, { size: 20, weight: 800, color: col });
    wrapText(g, v, 652, ry, 548, 22, { size: 19, weight: 700, color: C.text, maxLines: 2 });
  });
  if (d.landing) text(g, `LANDING · ${d.landing.verdict} · ${d.landing.sinkFpm} fpm · ${d.landing.speedKt} kt · ${d.landing.surface}`, 562, 452, { size: 16, weight: 800, color: C.dim });
  trace(g, d.trace, 540, 482, 680, 150);
  let kx = 540;
  for (const [k, label] of [['R', 'fly it again'], ['ENTER', 'sortie board']]) {
    kx += keyCap(g, k, kx, 676, { size: 18 }) + 8;
    text(g, label, kx, 682, { size: 20, weight: 800, color: C.text });
    kx += 140;
  }
}
