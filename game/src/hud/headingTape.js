// The heading tape across the top: a sliding compass with the big heading box, a bug on the
// next target and the gale wind marked where it comes from.
import { C } from './hudTheme.js';
import { panel, text, roundRect } from './panelDrawing.js';
import { angleDiff } from '../core/mathUtil.js';

export function drawHeadingTape(g, m, cx, y, w) {
  const x = cx - w / 2;
  const h = 34;
  panel(g, x, y, w, h, { fill: 'rgba(10, 16, 22, 0.6)', radius: 6 });
  const pxPerDeg = w / 90;
  g.save();
  g.beginPath();
  g.rect(x, y, w, h);
  g.clip();
  const start = Math.floor((m.headingDeg - 50) / 5) * 5;
  for (let d = start; d <= m.headingDeg + 50; d += 5) {
    const px = cx + angleDiff(m.headingDeg, d) * pxPerDeg;
    const dd = ((d % 360) + 360) % 360;
    const major = dd % 15 === 0;
    g.fillStyle = C.text;
    g.fillRect(px - 1, y + h - (major ? 12 : 7), 2, major ? 12 : 7);
    if (dd % 30 === 0) {
      const lab = { 0: 'N', 90: 'E', 180: 'S', 270: 'W' }[dd] ?? String(dd / 10).padStart(2, '0');
      text(g, lab, px, y + 17, { size: 16, weight: 800, color: lab.length === 1 ? C.amber : C.text, align: 'center' });
    }
  }
  for (const [deg, color] of [[m.bugDeg, C.amber], [m.windFromDeg, C.teal]]) {
    const px = cx + angleDiff(m.headingDeg, deg) * pxPerDeg;
    g.fillStyle = color;
    g.beginPath();
    g.moveTo(px, y + h - 2);
    g.lineTo(px - 7, y + h + 8);
    g.lineTo(px + 7, y + h + 8);
    g.fill();
  }
  g.restore();
  roundRect(g, cx - 48, y - 2, 96, h + 10, 6);
  g.fillStyle = '#05090c';
  g.fill();
  g.strokeStyle = C.edgeHot;
  g.lineWidth = 2;
  g.stroke();
  text(g, `${String(Math.round(m.headingDeg) % 360).padStart(3, '0')}°`, cx, y + 31, { size: 34, weight: 800, align: 'center' });
  // the wind reading sits just right of the tape, clear of the ticks and the gale banner
  panel(g, x + w + 8, y + 5, 112, 24, { fill: 'rgba(5, 9, 12, 0.72)', radius: 4 });
  text(g, `WIND ${String(Math.round(m.windFromDeg)).padStart(3, '0')}°/${Math.round(m.windKt)}`, x + w + 64, y + 23, { size: 15, weight: 800, color: C.teal, align: 'center' });
}
