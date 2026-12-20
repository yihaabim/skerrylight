// The radio, bottom left: who is talking, from where, on which frequency, and what they said.
import { C } from './hudTheme.js';
import { panel, text } from './panelDrawing.js';
import { paintPortrait } from './portraitPainter.js';

function wrap(g, str, maxW, size) {
  g.font = `600 ${size}px "Barlow Condensed", sans-serif`;
  const words = str.split(' ');
  const lines = [];
  let line = '';
  for (const w of words) {
    const t = line ? `${line} ${w}` : w;
    if (g.measureText(t).width > maxW && line) {
      lines.push(line);
      line = w;
    } else line = t;
  }
  if (line) lines.push(line);
  return lines;
}

export function drawRadioPanel(g, m, x, y, w, h) {
  panel(g, x, y, w, h, { accent: C.teal });
  const r = m.radio;
  if (!r) {
    text(g, 'RADIO · quiet', x + 12, y + 26, { size: 16, weight: 800, color: C.dim });
    return;
  }
  text(g, `RADIO ${r.who.freq}${r.stale ? ' · last call' : ''}`, x + 12, y + 24, { size: 15, weight: 800, color: r.stale ? C.dim : C.teal });
  paintPortrait(g, x + 12, y + 34, 62, r.who);
  text(g, r.who.name, x + 84, y + 50, { size: 19, weight: 800, color: C.text });
  text(g, r.who.role, x + 84, y + 70, { size: 14, weight: 700, color: C.dim, maxWidth: w - 96 });
  const lines = wrap(g, `“${r.text}”`, w - 24, 17).slice(0, 3);
  lines.forEach((l, i) => text(g, l, x + 12, y + 118 + i * 19, { size: 17, weight: 600, color: r.stale ? C.dim : C.text }));
}
