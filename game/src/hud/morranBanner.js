// The antagonist banner: THE MORRAN — how far the gale front is from Caird, how fast it comes,
// the gust it brings, and the countdown to the front reaching the strip: the sortie's clock.
import { C } from './hudTheme.js';
import { panel, text, bar, roundRect } from './panelDrawing.js';
import { formatClock, formatDistance } from '../core/units.js';

export function drawMorranBanner(g, m, cx, y, w) {
  const x = cx - w / 2;
  const h = 58;
  panel(g, x, y, w, h, { fill: 'rgba(14, 18, 30, 0.86)', edge: 'rgba(160, 170, 255, 0.55)', radius: 8 });
  // storm badge: a cloud with a bolt
  roundRect(g, x + 8, y + 8, 42, 42, 6);
  g.fillStyle = '#3a4058';
  g.fill();
  g.fillStyle = '#c8cee0';
  g.beginPath();
  g.arc(x + 22, y + 26, 7, 0, Math.PI * 2);
  g.arc(x + 31, y + 22, 9, 0, Math.PI * 2);
  g.arc(x + 39, y + 27, 6, 0, Math.PI * 2);
  g.fill();
  g.fillRect(x + 17, y + 26, 26, 7);
  g.fillStyle = C.yellow;
  g.beginPath();
  g.moveTo(x + 31, y + 31);
  g.lineTo(x + 25, y + 41);
  g.lineTo(x + 30, y + 41);
  g.lineTo(x + 27, y + 48);
  g.lineTo(x + 36, y + 37);
  g.lineTo(x + 31, y + 37);
  g.lineTo(x + 34, y + 31);
  g.closePath();
  g.fill();
  text(g, 'THE MORRAN', x + 60, y + 25, { size: 23, weight: 800, color: '#c9ceff' });
  text(g, `GALE FRONT ${formatDistance(m.gale.dist)} FROM CAIRD · ${m.gale.speedKmh} KM/H · GUSTS ${m.gale.gustKt} KT`, x + 60, y + 47, { size: 16, weight: 700, color: C.text, maxWidth: w - 190 });
  text(g, formatClock(m.gale.eta), x + w - 12, y + 42, { size: 36, weight: 800, color: m.gale.eta < 120 ? C.red : C.text, align: 'right' });
  text(g, 'TO THE STRIP', x + w - 12, y + 6, { size: 12, weight: 800, color: C.dim, align: 'right', base: 'top' });
  bar(g, x + 60, y + h - 6, w - 180, 3, 1 - m.gale.severity, '#9aa4ff');
}
