// Condition, lower right: fuel against bingo and reserve, the lamp's reach, and damage by
// surface on a top-down PETREL 4 with what each hit is costing right now.
import { C } from './hudTheme.js';
import { panel, text, bar } from './panelDrawing.js';

function planform(g, cx, cy, s, dmg) {
  const col = (v) => (v > 0.9 ? C.green : v > 0.6 ? C.yellow : C.red);
  g.save();
  g.translate(cx, cy);
  g.scale(s, s);
  g.lineWidth = 1.2 / s;
  // mainplane and tip floats
  g.fillStyle = 'rgba(200,210,215,0.55)';
  g.fillRect(-32, -6, 64, 7);
  g.fillStyle = col(dmg.floats);
  g.fillRect(-29, -8, 5, 11);
  g.fillRect(24, -8, 5, 11);
  // hull
  g.fillStyle = col(dmg.hull);
  g.beginPath();
  g.ellipse(0, 2, 5, 22, 0, 0, Math.PI * 2);
  g.fill();
  // engines
  g.fillStyle = col(dmg.leftEngine);
  g.fillRect(-13, -13, 6, 12);
  g.fillStyle = col(dmg.rightEngine);
  g.fillRect(7, -13, 6, 12);
  // tail
  g.fillStyle = col(dmg.tail);
  g.fillRect(-11, 21, 22, 4);
  // the lamp turret
  g.fillStyle = col(dmg.lamp);
  g.beginPath();
  g.arc(0, -14, 3.2, 0, Math.PI * 2);
  g.fill();
  g.restore();
}

export function drawConditionPanel(g, m, x, y, w) {
  const h = 216;
  panel(g, x, y, w, h, { accent: C.green });
  text(g, 'FUEL', x + 12, y + 26, { size: 18, weight: 800, color: C.amber });
  text(g, `${m.fuelPct}%`, x + w - 12, y + 30, { size: 30, weight: 800, color: m.annunciators.bingo ? C.red : C.text, align: 'right' });
  bar(g, x + 12, y + 38, w - 24, 9, m.fuelPct / 100, C.amber, { mark: m.bingoPct / 100 });
  text(g, `${Math.round(m.fuelKg)} KG · BINGO ${m.bingoPct}% · ${m.minutesToReserve} MIN TO RESERVE`, x + 12, y + 64, { size: 14, weight: 700, color: C.dim, maxWidth: w - 24 });
  text(g, 'LAMP', x + 12, y + 88, { size: 16, weight: 800, color: '#ffe9a0' });
  bar(g, x + 60, y + 79, w - 196, 9, m.lamp.strength, '#ffe9a0', { mark: m.lamp.threshold });
  text(g, m.lamp.label, x + w - 12, y + 89, { size: 15, weight: 800, color: m.lamp.lit ? '#ffe9a0' : C.dim, align: 'right' });
  planform(g, x + 46, y + 158, 1.15, m.damage);
  m.damageRows.forEach((row, i) => {
    const ry = y + 110 + i * 17;
    text(g, row.label, x + 92, ry + 4, { size: 14, weight: 800, color: C.dim });
    text(g, `${row.pct}%`, x + 146, ry + 4, { size: 14, weight: 800, color: row.pct > 90 ? C.green : row.pct > 60 ? C.yellow : C.red });
    text(g, row.effect, x + w - 12, ry + 4, { size: 13, weight: 700, color: row.effect === 'OK' ? C.faint : C.text, align: 'right' });
  });
}
