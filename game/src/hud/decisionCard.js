// The push-or-divert card: PUSH ON with the lamp, or DIVERT to relight the dark rock — each
// with the seconds the boats go dark, the metres the worst-placed boat sets toward the reef
// against its clearance, and the fuel it lands with, worked out before the pilot commits.
import { C } from './hudTheme.js';
import { panel, text, keyCap, roundRect } from './panelDrawing.js';

export function drawDecisionCard(g, m, x, y, w) {
  const d = m.decision;
  const h = 26 + d.options.length * 76 + 8;
  panel(g, x, y, w, h, { accent: C.amber, edge: 'rgba(255, 181, 58, 0.55)' });
  text(g, 'PUSH OR DIVERT', x + 12, y + 23, { size: 19, weight: 800, color: C.amber });
  text(g, `${d.boatsLeft} ${d.boatsLeft === 1 ? 'BOAT' : 'BOATS'} OUT`, x + w - 12, y + 23, { size: 15, weight: 800, color: C.dim, align: 'right' });
  d.options.forEach((o, i) => {
    const oy = y + 32 + i * 76;
    roundRect(g, x + 8, oy, w - 16, 70, 6);
    g.fillStyle = o.selected ? 'rgba(255, 181, 58, 0.16)' : 'rgba(255,255,255,0.05)';
    g.fill();
    if (o.selected) {
      g.strokeStyle = C.amber;
      g.lineWidth = 2;
      g.stroke();
    }
    keyCap(g, o.key, x + 16, oy + 24, { size: 16 });
    text(g, o.label, x + 46, oy + 23, { size: 19, weight: 800, color: C.text, maxWidth: w - 64 });
    text(g, o.what, x + 46, oy + 42, { size: 14, weight: 700, color: C.dim, maxWidth: w - 60 });
    const reefOk = o.setM < o.clearM || o.clearM === 0;
    const reef = o.clearM ? `sets ${o.setM} m / ${o.clearM} m clear` : 'no boat dark';
    text(g, reef, x + 46, oy + 61, { size: 14, weight: 800, color: reefOk ? C.green : C.red });
    text(g, `lands ${o.landKg} kg`, x + w - 16, oy + 61, { size: 14, weight: 800, color: o.marginKg >= 0 ? C.green : C.red, align: 'right' });
  });
  return h;
}
