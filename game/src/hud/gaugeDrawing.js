// Round panel gauges, lit like a real panel at dusk: a bezel, a dial with ticks, numbers and
// coloured arcs, a needle that points at the live value and a digital window beneath.
import { C, font } from './hudTheme.js';
import { text } from './panelDrawing.js';

const TAU = Math.PI * 2;

export function bezel(g, cx, cy, r, label) {
  const grad = g.createRadialGradient(cx - r * 0.3, cy - r * 0.4, r * 0.2, cx, cy, r * 1.08);
  grad.addColorStop(0, '#5a6066');
  grad.addColorStop(1, '#1a1e22');
  g.beginPath();
  g.arc(cx, cy, r + 6, 0, TAU);
  g.fillStyle = grad;
  g.fill();
  g.beginPath();
  g.arc(cx, cy, r, 0, TAU);
  const face = g.createRadialGradient(cx, cy - r * 0.3, r * 0.1, cx, cy, r);
  face.addColorStop(0, '#20282e');
  face.addColorStop(1, '#0b1014');
  g.fillStyle = face;
  g.fill();
  if (label) text(g, label, cx, cy + r * 0.42, { size: 12, weight: 800, color: C.dim, align: 'center' });
}

/** Map a value to an angle on a dial sweeping from a0 to a1 (radians, clockwise from up). */
export function dialAngle(v, lo, hi, a0, a1) {
  const t = Math.max(0, Math.min(1, (v - lo) / (hi - lo)));
  return a0 + (a1 - a0) * t;
}

function polar(cx, cy, r, a) {
  return [cx + Math.sin(a) * r, cy - Math.cos(a) * r];
}

export function arcBand(g, cx, cy, r, lo, hi, vlo, vhi, a0, a1, color, width = 5) {
  g.beginPath();
  g.arc(cx, cy, r, dialAngle(lo, vlo, vhi, a0, a1) - Math.PI / 2, dialAngle(hi, vlo, vhi, a0, a1) - Math.PI / 2);
  g.strokeStyle = color;
  g.lineWidth = width;
  g.stroke();
}

export function ticks(g, cx, cy, r, vlo, vhi, step, a0, a1, { major = 0, labels = false, labelScale = 1, size = 12 } = {}) {
  for (let v = vlo; v <= vhi + 1e-6; v += step) {
    const isMajor = major ? Math.abs(v / major - Math.round(v / major)) < 1e-6 : true;
    const a = dialAngle(v, vlo, vhi, a0, a1);
    const [x0, y0] = polar(cx, cy, r, a);
    const [x1, y1] = polar(cx, cy, r - (isMajor ? 9 : 5), a);
    g.beginPath();
    g.moveTo(x0, y0);
    g.lineTo(x1, y1);
    g.strokeStyle = '#e8e2d2';
    g.lineWidth = isMajor ? 2 : 1;
    g.stroke();
    if (labels && isMajor) {
      const [lx, ly] = polar(cx, cy, r - 19, a);
      text(g, String(Math.round(v * labelScale)), lx, ly + 4, { size, weight: 700, color: '#e8e2d2', align: 'center' });
    }
  }
}

export function needle(g, cx, cy, r, a, { color = '#f8f4e8', width = 3, tail = 0.18 } = {}) {
  const [x1, y1] = polar(cx, cy, r, a);
  const [x0, y0] = polar(cx, cy, -r * tail, a);
  g.beginPath();
  g.moveTo(x0, y0);
  g.lineTo(x1, y1);
  g.strokeStyle = color;
  g.lineWidth = width;
  g.lineCap = 'round';
  g.stroke();
  g.beginPath();
  g.arc(cx, cy, 4.5, 0, TAU);
  g.fillStyle = '#c8392a';
  g.fill();
}

export function readout(g, cx, y, str, { color = C.text, size = 15 } = {}) {
  g.font = font(size, 800);
  const w = g.measureText(str).width + 12;
  g.fillStyle = '#05080b';
  g.fillRect(cx - w / 2, y - size, w, size + 6);
  g.strokeStyle = 'rgba(255,255,255,0.18)';
  g.strokeRect(cx - w / 2 + 0.5, y - size + 0.5, w - 1, size + 5);
  text(g, str, cx, y + 1, { size, weight: 800, color, align: 'center' });
}
