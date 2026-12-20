// The pause card: the sortie's goal, the trade-off and every control, over the frozen view.
import { C } from '../hud/hudTheme.js';
import { panel, text, keyCap } from '../hud/panelDrawing.js';
import { CONTROLS } from '../hud/keyLegend.js';

export function drawPause(g, def) {
  g.fillStyle = 'rgba(6, 10, 16, 0.6)';
  g.fillRect(0, 0, 1280, 800);
  panel(g, 340, 160, 600, 470, { accent: C.amber });
  text(g, 'PAUSED', 640, 216, { size: 48, weight: 800, color: '#fff1c8', align: 'center' });
  text(g, `${def.name} — ${def.brief}`, 640, 252, { size: 19, weight: 700, color: C.amber, align: 'center', maxWidth: 560 });
  CONTROLS.forEach(([k, label], i) => {
    const y = 300 + i * 26;
    keyCap(g, k, 470, y, { size: 14 });
    text(g, label, 600, y + 5, { size: 18, weight: 700, color: C.text });
  });
  text(g, 'ESC to fly on · R to restart · ENTER for the board', 640, 610, { size: 17, weight: 800, color: C.dim, align: 'center' });
}
