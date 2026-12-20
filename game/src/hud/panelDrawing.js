// Drawing helpers every HUD panel shares: glass panels with a coloured header rule, text in the
// HUD type, bars, key caps and check boxes.
import { C, font } from './hudTheme.js';

export function roundRect(g, x, y, w, h, r) {
  g.beginPath();
  g.moveTo(x + r, y);
  g.arcTo(x + w, y, x + w, y + h, r);
  g.arcTo(x + w, y + h, x, y + h, r);
  g.arcTo(x, y + h, x, y, r);
  g.arcTo(x, y, x + w, y, r);
  g.closePath();
}

/** A glass panel with an optional accent rule on top. */
export function panel(g, x, y, w, h, { accent = null, fill = C.glass, radius = 8, edge = C.edge } = {}) {
  g.save();
  g.shadowColor = 'rgba(0,0,0,0.35)';
  g.shadowBlur = 10;
  g.shadowOffsetY = 3;
  roundRect(g, x, y, w, h, radius);
  g.fillStyle = fill;
  g.fill();
  g.restore();
  roundRect(g, x + 0.5, y + 0.5, w - 1, h - 1, radius);
  g.strokeStyle = edge;
  g.lineWidth = 1;
  g.stroke();
  if (accent) {
    g.fillStyle = accent;
    roundRect(g, x + 10, y, w - 20, 3, 1.5);
    g.fill();
  }
}

export function text(g, str, x, y, { size = 18, weight = 600, color = C.text, align = 'left', base = 'alphabetic', maxWidth } = {}) {
  g.font = font(size, weight);
  g.fillStyle = color;
  g.textAlign = align;
  g.textBaseline = base;
  if (maxWidth) g.fillText(str, x, y, maxWidth);
  else g.fillText(str, x, y);
}

/** Text with a dark halo, for labels drawn straight over the 3D world. */
export function haloText(g, str, x, y, opts = {}) {
  g.save();
  g.font = font(opts.size ?? 18, opts.weight ?? 700);
  g.textAlign = opts.align ?? 'center';
  g.textBaseline = opts.base ?? 'alphabetic';
  g.lineJoin = 'round';
  g.lineWidth = opts.halo ?? 5;
  g.strokeStyle = 'rgba(8, 12, 16, 0.85)';
  g.strokeText(str, x, y);
  g.fillStyle = opts.color ?? C.text;
  g.fillText(str, x, y);
  g.restore();
}

export function measure(g, str, size, weight = 600) {
  g.font = font(size, weight);
  return g.measureText(str).width;
}

/** A horizontal bar: `value` 0..1 filled in `color` over a dark track. */
export function bar(g, x, y, w, h, value, color, { track = 'rgba(255,255,255,0.12)', mark = null } = {}) {
  roundRect(g, x, y, w, h, h / 2);
  g.fillStyle = track;
  g.fill();
  const v = Math.max(0, Math.min(1, value));
  if (v > 0) {
    roundRect(g, x, y, Math.max(h, w * v), h, h / 2);
    g.fillStyle = color;
    g.fill();
  }
  if (mark !== null) {
    g.fillStyle = C.text;
    g.fillRect(x + w * mark - 1, y - 3, 2, h + 6);
  }
}

/** A key cap such as [1] or [SPACE]. Returns its width. */
export function keyCap(g, label, x, y, { size = 15, color = C.ink, fill = C.text } = {}) {
  const w = Math.max(size * 1.5, measure(g, label, size, 800) + 12);
  roundRect(g, x, y - size - 2, w, size + 8, 4);
  g.fillStyle = fill;
  g.fill();
  text(g, label, x + w / 2, y + 2, { size, weight: 800, color, align: 'center' });
  return w;
}

export function checkBox(g, x, y, s, state) {
  roundRect(g, x, y, s, s, 3);
  g.strokeStyle = state === 'failed' ? C.red : state === 'done' ? C.green : C.dim;
  g.lineWidth = 2;
  g.stroke();
  if (state === 'done') {
    g.strokeStyle = C.green;
    g.lineWidth = 3;
    g.beginPath();
    g.moveTo(x + s * 0.2, y + s * 0.55);
    g.lineTo(x + s * 0.42, y + s * 0.78);
    g.lineTo(x + s * 0.82, y + s * 0.25);
    g.stroke();
  } else if (state === 'failed') {
    g.strokeStyle = C.red;
    g.lineWidth = 3;
    g.beginPath();
    g.moveTo(x + s * 0.25, y + s * 0.25);
    g.lineTo(x + s * 0.75, y + s * 0.75);
    g.moveTo(x + s * 0.75, y + s * 0.25);
    g.lineTo(x + s * 0.25, y + s * 0.75);
    g.stroke();
  }
}

/** Text wrapped to `maxWidth`, `lineH` apart; returns the number of lines drawn. */
export function wrapText(g, str, x, y, maxWidth, lineH, opts = {}) {
  g.font = font(opts.size ?? 18, opts.weight ?? 600);
  const words = String(str).split(' ');
  const lines = [];
  let line = '';
  for (const w of words) {
    const t = line ? `${line} ${w}` : w;
    if (g.measureText(t).width > maxWidth && line) {
      lines.push(line);
      line = w;
    } else line = t;
  }
  if (line) lines.push(line);
  lines.slice(0, opts.maxLines ?? 9).forEach((l, i) => text(g, l, x, y + i * lineH, opts));
  return lines.length;
}
