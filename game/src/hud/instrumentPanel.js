// The instrument panel along the bottom: airspeed with the water-touchdown window painted on its
// dial, attitude, altimeter with the lamp band, heading with a bug on the lamp's boat, vertical
// speed, and the lamp-and-fuel gauge, under a row of annunciator lights.
import { C } from './hudTheme.js';
import { panel, text, roundRect } from './panelDrawing.js';
import { bezel, ticks, needle, readout, arcBand, dialAngle } from './gaugeDrawing.js';

const SWEEP = [-2.45, 2.45];

function airspeed(g, cx, cy, r, m) {
  bezel(g, cx, cy, r, 'KNOTS');
  arcBand(g, cx, cy, r - 3, m.touchdownKt[0], m.touchdownKt[1], 40, 200, SWEEP[0], SWEEP[1], C.teal, 6);
  arcBand(g, cx, cy, r - 3, 40, m.stallKt, 40, 200, SWEEP[0], SWEEP[1], C.red, 6);
  arcBand(g, cx, cy, r - 3, 175, 200, 40, 200, SWEEP[0], SWEEP[1], C.red, 6);
  ticks(g, cx, cy, r - 6, 40, 200, 10, SWEEP[0], SWEEP[1], { major: 40, labels: true });
  needle(g, cx, cy, r - 10, dialAngle(m.speedKt, 40, 200, SWEEP[0], SWEEP[1]));
  readout(g, cx, cy + r * 0.78, `${Math.round(m.speedKt)}`);
}

function attitude(g, cx, cy, r, m) {
  g.save();
  g.beginPath();
  g.arc(cx, cy, r, 0, Math.PI * 2);
  g.clip();
  g.translate(cx, cy);
  g.rotate((-m.bankDeg * Math.PI) / 180);
  const off = (m.pitchDeg / 30) * r;
  g.fillStyle = '#3b8fc8';
  g.fillRect(-r * 2, -r * 2 + off, r * 4, r * 2);
  g.fillStyle = '#8a5a32';
  g.fillRect(-r * 2, off, r * 4, r * 2);
  g.strokeStyle = '#f3efe6';
  g.lineWidth = 2;
  g.beginPath();
  g.moveTo(-r * 2, off);
  g.lineTo(r * 2, off);
  g.stroke();
  for (const p of [-20, -10, 10, 20]) {
    const y = off - (p / 30) * r;
    g.beginPath();
    g.moveTo(-r * 0.22, y);
    g.lineTo(r * 0.22, y);
    g.lineWidth = 1.5;
    g.stroke();
  }
  g.restore();
  g.beginPath();
  g.arc(cx, cy, r, 0, Math.PI * 2);
  g.strokeStyle = '#2a3036';
  g.lineWidth = 6;
  g.stroke();
  g.strokeStyle = C.amber;
  g.lineWidth = 4;
  g.beginPath();
  g.moveTo(cx - r * 0.55, cy);
  g.lineTo(cx - r * 0.18, cy);
  g.lineTo(cx - r * 0.08, cy + 8);
  g.moveTo(cx + r * 0.55, cy);
  g.lineTo(cx + r * 0.18, cy);
  g.lineTo(cx + r * 0.08, cy + 8);
  g.stroke();
  // bank index
  g.save();
  g.translate(cx, cy);
  g.rotate((-m.bankDeg * Math.PI) / 180);
  g.fillStyle = C.amber;
  g.beginPath();
  g.moveTo(0, -r + 4);
  g.lineTo(-6, -r + 14);
  g.lineTo(6, -r + 14);
  g.fill();
  g.restore();
  readout(g, cx, cy + r * 0.78, `${m.bankDeg >= 0 ? 'R' : 'L'} ${Math.abs(Math.round(m.bankDeg))}°`, { size: 13 });
}

function altimeter(g, cx, cy, r, m) {
  bezel(g, cx, cy, r, 'FT AGL');
  const max = 1000;
  arcBand(g, cx, cy, r - 3, m.lampBandFt[0], m.lampBandFt[1], 0, max, 0, Math.PI * 2 * 0.999, "#ffe9a0", 6);
  arcBand(g, cx, cy, r - 3, 0, 30, 0, max, 0, Math.PI * 2 * 0.999, C.teal, 6);
  ticks(g, cx, cy, r - 6, 0, max, 50, 0, Math.PI * 2 * 0.95, { major: 200, labels: true, labelScale: 0.01 });
  needle(g, cx, cy, r - 10, dialAngle(m.aglFt % max, 0, max, 0, Math.PI * 2));
  needle(g, cx, cy, r * 0.5, dialAngle(m.altFt % 10000, 0, 10000, 0, Math.PI * 2), { width: 5, color: '#c8c2b2' });
  readout(g, cx, cy + r * 0.78, `${Math.round(m.aglFt)}`);
}

function heading(g, cx, cy, r, m) {
  bezel(g, cx, cy, r);
  g.save();
  g.translate(cx, cy);
  g.rotate((-m.headingDeg * Math.PI) / 180);
  for (let d = 0; d < 360; d += 10) {
    const a = (d * Math.PI) / 180;
    const major = d % 30 === 0;
    g.strokeStyle = '#e8e2d2';
    g.lineWidth = major ? 2 : 1;
    g.beginPath();
    g.moveTo(Math.sin(a) * (r - 4), -Math.cos(a) * (r - 4));
    g.lineTo(Math.sin(a) * (r - (major ? 12 : 8)), -Math.cos(a) * (r - (major ? 12 : 8)));
    g.stroke();
    if (major) {
      const lab = { 0: 'N', 90: 'E', 180: 'S', 270: 'W' }[d] ?? String(d / 10);
      g.save();
      g.translate(Math.sin(a) * (r - 22), -Math.cos(a) * (r - 22));
      g.rotate(a);
      text(g, lab, 0, 5, { size: 13, weight: 800, color: lab.length === 1 && isNaN(lab) ? C.amber : '#e8e2d2', align: 'center' });
      g.restore();
    }
  }
  // bug on the bearing to the boat the lamp should be on
  const bug = (m.bugDeg * Math.PI) / 180;
  g.fillStyle = C.amber;
  g.save();
  g.rotate(bug);
  g.fillRect(-5, -r + 1, 10, 7);
  g.restore();
  // the wind arrow
  g.save();
  g.rotate(((m.windFromDeg + 180) * Math.PI) / 180);
  g.strokeStyle = C.teal;
  g.lineWidth = 3;
  g.beginPath();
  g.moveTo(0, r * 0.45);
  g.lineTo(0, -r * 0.4);
  g.lineTo(-6, -r * 0.28);
  g.moveTo(0, -r * 0.4);
  g.lineTo(6, -r * 0.28);
  g.stroke();
  g.restore();
  g.restore();
  // aircraft symbol
  g.fillStyle = C.text;
  g.fillRect(cx - 1.5, cy - 12, 3, 22);
  g.fillRect(cx - 12, cy - 4, 24, 3);
  g.fillRect(cx - 6, cy + 8, 12, 2);
  readout(g, cx, cy + r * 0.78, `${String(Math.round(m.headingDeg) % 360).padStart(3, '0')}°`);
}

function verticalSpeed(g, cx, cy, r, m) {
  bezel(g, cx, cy, r, 'FPM ×100');
  const a0 = -Math.PI * 0.95;
  const a1 = Math.PI * 0.95;
  ticks(g, cx, cy, r - 6, -20, 20, 2, a0 - Math.PI / 2 + Math.PI / 2, a1, { major: 10, labels: true });
  needle(g, cx, cy, r - 10, dialAngle(m.vsFpm / 100, -20, 20, a0, a1));
  readout(g, cx, cy + r * 0.78, `${m.vsFpm >= 0 ? '+' : ''}${Math.round(m.vsFpm / 10) * 10}`, { size: 13 });
}

function lampAndFuel(g, cx, cy, r, m) {
  bezel(g, cx, cy, r);
  // left half: lamp strength on the boat, right half: fuel share
  const wl = [-Math.PI * 0.9, -Math.PI * 0.1];
  const fr = [Math.PI * 0.9, Math.PI * 0.1];
  ticks(g, cx, cy, r - 6, 0, 100, 25, wl[0], wl[1], { major: 50, labels: false });
  ticks(g, cx, cy, r - 6, 0, 100, 25, fr[0], fr[1], { major: 50, labels: false });
  arcBand(g, cx, cy, r - 3, 0, m.lamp.threshold * 100, 0, 100, wl[0], wl[1], C.red, 5);
  arcBand(g, cx, cy, r - 3, 0, m.reservePct, 0, 100, fr[1], fr[0], C.red, 5);
  needle(g, cx, cy, r - 12, dialAngle(m.lamp.strength * 100, 0, 100, wl[0], wl[1]), { color: '#ffe9a0' });
  needle(g, cx, cy, r - 12, dialAngle(m.fuelPct, 0, 100, fr[0], fr[1]), { color: C.amber });
  text(g, 'LAMP', cx - r * 0.42, cy + r * 0.32, { size: 11, weight: 800, color: '#ffe9a0', align: 'center' });
  text(g, 'FUEL', cx + r * 0.42, cy + r * 0.32, { size: 11, weight: 800, color: C.amber, align: 'center' });
  readout(g, cx, cy + r * 0.78, `${Math.round(m.lamp.strength * 100)}% · ${m.fuelPct}%`, { size: 13 });
}

const ANNUNCIATORS = [
  ['LAMP LOCK', 'lampLock', '#ffe9a0'],
  ['GEAR', 'gear', C.green],
  ['FLAPS', 'flaps', C.teal],
  ['STALL', 'stall', C.red],
  ['BINGO', 'bingo', C.red],
  ['SALT ENG', 'engHot', C.fire],
];

export function drawInstrumentPanel(g, m, x, y, w, h) {
  panel(g, x, y, w, h, { fill: 'rgba(12, 18, 24, 0.90)', accent: C.amber });
  // annunciator row
  const aw = (w - 24 - 5 * 6) / 6;
  ANNUNCIATORS.forEach(([label, key, color], i) => {
    const ax = x + 12 + i * (aw + 6);
    const on = m.annunciators[key];
    roundRect(g, ax, y + 9, aw, 20, 4);
    g.fillStyle = on ? color : 'rgba(255,255,255,0.07)';
    g.fill();
    text(g, label, ax + aw / 2, y + 24, { size: 14, weight: 800, color: on ? C.ink : C.faint, align: 'center' });
  });
  const gauges = [airspeed, attitude, altimeter, heading, verticalSpeed, lampAndFuel];
  const titles = ['AIRSPEED', 'ATTITUDE', 'ALTIMETER', 'HEADING', 'VERT SPEED', 'LAMP · FUEL'];
  const slot = w / gauges.length;
  const r = Math.min(slot / 2 - 10, (h - 52) / 2);
  gauges.forEach((fn, i) => {
    const cx = x + slot * (i + 0.5);
    const cy = y + 36 + r + 4;
    fn(g, cx, cy, r, m);
    text(g, titles[i], cx, y + h - 4, { size: 12, weight: 800, color: C.dim, align: 'center' });
  });
}
