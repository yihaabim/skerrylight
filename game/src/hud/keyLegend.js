// The key legend along the bottom edge: every control the pilot has, in one line.
import { C } from './hudTheme.js';
import { keyCap, text } from './panelDrawing.js';

export const CONTROLS = [
  ['W/S', 'pitch'], ['A/D', 'roll'], ['Q/E', 'rudder'], ['SHIFT/CTRL', 'throttle'], ['MOUSE', 'yoke'],
  ['L', 'lamp'], ['1/2', 'push / divert'], ['G', 'gear'], ['F', 'flaps'], ['B', 'water brake'], ['C', 'camera'], ['ESC', 'pause'],
];

export function drawKeyLegend(g, x, y, w) {
  g.fillStyle = 'rgba(6, 10, 14, 0.78)';
  g.fillRect(x, y - 16, w, 22);
  let cx = x + 10;
  for (const [k, label] of CONTROLS) {
    cx += keyCap(g, k, cx, y, { size: 12 }) + 4;
    g.font = '700 13px "Barlow Condensed", sans-serif';
    text(g, label, cx, y + 1, { size: 13, weight: 700, color: C.dim });
    cx += g.measureText(label).width + 12;
  }
}
