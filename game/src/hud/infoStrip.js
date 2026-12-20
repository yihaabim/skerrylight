// The permanent info strip above the panel: the rule for the task at hand, the nearest threat
// with its time, and the cause of the last thing that happened.
import { C } from './hudTheme.js';
import { panel, text } from './panelDrawing.js';

export function drawInfoStrip(g, m, x, y, w) {
  panel(g, x, y, w, 30, { fill: 'rgba(8, 13, 18, 0.82)', radius: 6 });
  const cols = [
    ['RULE', m.info.rule, C.amber],
    ['THREAT', m.info.threat, C.fire],
    ['LAST', m.info.last, C.teal],
  ];
  const cw = w / 3;
  cols.forEach(([label, body, color], i) => {
    const cx = x + 10 + i * cw;
    text(g, label, cx, y + 21, { size: 14, weight: 800, color });
    text(g, body, cx + 50, y + 21, { size: 15, weight: 700, color: C.text, maxWidth: cw - 64 });
  });
}
