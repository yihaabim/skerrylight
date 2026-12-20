// Rain on the glass: slanted streaks across the view that thicken as THE MORRAN gets closer,
// drawn under the panels so the weather reads in every frame. Fixed pattern per frame number.
import { makeRng } from '../core/seededRandom.js';

export function drawRain(g, severity, frame, w = 1280, h = 800) {
  const count = Math.round(40 + severity * 260);
  const rng = makeRng(1000 + (frame % 8));
  g.save();
  g.lineCap = 'round';
  for (let k = 0; k < count; k++) {
    const x = rng.next() * (w + 200) - 100;
    const y = rng.next() * h;
    const len = 18 + rng.next() * 30;
    g.strokeStyle = `rgba(215, 228, 240, ${0.08 + rng.next() * 0.14 * (0.5 + severity)})`;
    g.lineWidth = 1 + rng.next() * 0.8;
    g.beginPath();
    g.moveTo(x, y);
    g.lineTo(x - len * 0.28, y + len);
    g.stroke();
  }
  g.restore();
}
