// The throttle quadrant: a slim lever track beside the speed tape showing the power set, with
// the orbit's power band marked, so throttle discipline is readable at a glance.
import { C } from './hudTheme.js';
import { text, roundRect } from './panelDrawing.js';

const ORBIT_BAND = [0.55, 0.72]; // the power that holds 95–110 kt in a lamp orbit

export function drawThrottleQuadrant(g, m, x, y, w, h) {
  roundRect(g, x, y, w, h, 4);
  g.fillStyle = 'rgba(10, 16, 22, 0.72)';
  g.fill();
  g.strokeStyle = C.edge;
  g.lineWidth = 1;
  g.stroke();
  const at = (v) => y + h - 4 - v * (h - 8);
  // the orbit band
  g.fillStyle = 'rgba(76, 214, 140, 0.35)';
  g.fillRect(x + 2, at(ORBIT_BAND[1]), w - 4, at(ORBIT_BAND[0]) - at(ORBIT_BAND[1]));
  // the power set
  const p = Math.max(0, Math.min(1, m.throttle));
  g.fillStyle = C.amber;
  g.fillRect(x + 3, at(p), w - 6, y + h - 4 - at(p));
  // the lever handle
  roundRect(g, x - 3, at(p) - 4, w + 6, 8, 3);
  g.fillStyle = '#fff1c8';
  g.fill();
  text(g, 'PWR', x + w / 2, y - 6, { size: 13, weight: 800, color: C.dim, align: 'center' });
  text(g, `${Math.round(p * 100)}%`, x + w / 2, y + h + 16, { size: 14, weight: 800, color: C.amber, align: 'center' });
}
