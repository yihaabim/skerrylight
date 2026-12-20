// The speed tape (left of the aircraft) and the altitude tape (right), with the windows that
// matter painted on them: teal for the water-touchdown speeds, red below the stall, warm for the lamp band.
import { C } from './hudTheme.js';
import { panel, text, roundRect } from './panelDrawing.js';

function tape(g, x, y, w, h, value, { step, label, unit, bands, align, sub, subColor, big }) {
  panel(g, x, y, w, h, { fill: 'rgba(10, 16, 22, 0.55)', radius: 6 });
  const mid = y + h / 2;
  const pxPer = h / (step * 8);
  g.save();
  g.beginPath();
  g.rect(x, y + 2, w, h - 4);
  g.clip();
  for (const b of bands) {
    const y0 = mid - (b.hi - value) * pxPer;
    const y1 = mid - (b.lo - value) * pxPer;
    g.fillStyle = b.color;
    g.fillRect(align === 'left' ? x + w - 9 : x + 3, y0, 6, y1 - y0);
  }
  const first = Math.floor((value - step * 5) / step) * step;
  for (let v = first; v <= value + step * 5; v += step / 2) {
    if (v < 0) continue;
    const ty = mid - (v - value) * pxPer;
    const major = Math.abs(v / step - Math.round(v / step)) < 1e-6;
    g.fillStyle = C.text;
    if (align === 'left') g.fillRect(x + w - 22, ty, major ? 12 : 7, 2);
    else g.fillRect(x + 10, ty, major ? 12 : 7, 2);
    if (major) text(g, String(Math.round(v)), align === 'left' ? x + w - 28 : x + 28, ty + 6, { size: 16, weight: 700, color: C.text, align: align === 'left' ? 'right' : 'left' });
  }
  g.restore();
  // the value box pointing at the aircraft
  const bw = w + 18;
  const bx = align === 'left' ? x - 4 : x - 14;
  roundRect(g, bx, mid - 26, bw, 52, 6);
  g.fillStyle = '#05090c';
  g.fill();
  g.strokeStyle = C.edgeHot;
  g.lineWidth = 2;
  g.stroke();
  text(g, big, bx + bw / 2, mid + 14, { size: 40, weight: 800, color: C.text, align: 'center' });
  text(g, label, x + w / 2, y - 8, { size: 18, weight: 800, color: C.amber, align: 'center' });
  text(g, unit, x + w / 2, y + h + 18, { size: 14, weight: 800, color: C.dim, align: 'center' });
  if (sub) text(g, sub, x + w / 2, y + h + 36, { size: 16, weight: 800, color: subColor, align: 'center' });
}

export function drawSpeedTape(g, m, x, y, w, h) {
  tape(g, x, y, w, h, m.speedKt, {
    step: 20,
    label: 'SPEED',
    unit: 'KT IAS',
    align: 'left',
    big: String(Math.round(m.speedKt)),
    bands: [
      { lo: m.touchdownKt[0], hi: m.touchdownKt[1], color: C.teal },
      { lo: 0, hi: m.stallKt, color: C.red },
    ],
    sub: m.speedNote,
    subColor: m.speedNoteColor,
  });
}

export function drawAltitudeTape(g, m, x, y, w, h) {
  tape(g, x, y, w, h, m.aglFt, {
    step: 100,
    label: 'ALTITUDE',
    unit: 'FT AGL',
    align: 'right',
    big: String(Math.round(m.aglFt)),
    bands: [
      { lo: m.lampBandFt[0], hi: m.lampBandFt[1], color: '#ffe9a0' },
      { lo: 0, hi: 30, color: C.teal },
    ],
    sub: m.altNote,
    subColor: m.altNoteColor,
  });
}
