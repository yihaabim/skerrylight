// The title block, top left: SKERRYLIGHT, the sortie, the one trade-off of the game, and the
// scope strip counted from the campaign's own data.
import { C } from './hudTheme.js';
import { text, panel } from './panelDrawing.js';

export function drawTitleBlock(g, m, x, y, w) {
  panel(g, x, y, w, 112, { fill: 'rgba(10, 16, 22, 0.78)', accent: C.teal });
  text(g, 'SKERRYLIGHT', x + 14, y + 50, { size: 50, weight: 800, color: '#fff1c8' });
  text(g, `SORTIE ${m.sortieNumber}/${m.sortieTotal}`, x + 262, y + 26, { size: 17, weight: 800, color: C.amber });
  text(g, m.sortieName, x + 262, y + 48, { size: 21, weight: 800, color: C.text, maxWidth: w - 274 });
  text(g, 'Hold the beam on the boats — or break off and relight the rock', x + 14, y + 78, { size: 21, weight: 800, color: C.amber, maxWidth: w - 28 });
  text(g, m.scopeStrip, x + 14, y + 102, { size: 15, weight: 700, color: C.teal, maxWidth: w - 28 });
}
