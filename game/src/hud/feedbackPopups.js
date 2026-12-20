// Feedback popups in the middle of the view: points and a verdict for each boat lit home, light
// relit and landing, rising and fading so the event reads as it happens.
import { C } from './hudTheme.js';
import { haloText } from './panelDrawing.js';

export function pushPopup(session, title, sub, color = C.amber) {
  session.popups.push({ title, sub, color, born: session.time });
}

export function drawPopups(g, session, cx, cy) {
  const life = 3.2;
  session.popups = session.popups.filter((p) => session.time - p.born < life);
  session.popups.forEach((p, i) => {
    const age = session.time - p.born;
    const y = cy - age * 14 - i * 58;
    g.save();
    g.globalAlpha = Math.min(1, (life - age) * 1.5);
    haloText(g, p.title, cx, y, { size: 40, weight: 800, color: p.color, halo: 7 });
    if (p.sub) haloText(g, p.sub, cx, y + 26, { size: 19, weight: 800, color: C.text });
    g.restore();
  });
}
