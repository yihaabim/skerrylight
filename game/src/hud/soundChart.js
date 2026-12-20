// The Sound chart, top right: the Harrow Skerries north up — land, shallows and deep water from
// the coast heights, the fairway and its marks, the reef, each light (lit with its beam sector,
// dark in grey), the boats by name, THE MORRAN's front hatched in from the west, and PETREL 4.
import { C } from './hudTheme.js';
import { panel, text } from './panelDrawing.js';
import { MAP_HALF } from '../world/coastHeight.js';

let chartCanvas = null;

function paintCoast(coast) {
  if (chartCanvas) return chartCanvas;
  chartCanvas = document.createElement('canvas');
  chartCanvas.width = coast.n;
  chartCanvas.height = coast.n;
  const cg = chartCanvas.getContext('2d');
  const img = cg.createImageData(coast.n, coast.n);
  for (let k = 0; k < coast.n * coast.n; k++) {
    const h = coast.heights[k];
    const o = k * 4;
    let rgb;
    if (h > 0) rgb = [96 + Math.min(80, h * 0.6), 104 + Math.min(70, h * 0.4), 78];
    else if (h > -8) rgb = [62, 128, 136];
    else if (h > -20) rgb = [34, 84, 102];
    else rgb = [18, 46, 64];
    img.data[o] = rgb[0];
    img.data[o + 1] = rgb[1];
    img.data[o + 2] = rgb[2];
    img.data[o + 3] = 255;
  }
  cg.putImageData(img, 0, 0);
  return chartCanvas;
}

export function drawSoundChart(g, m, session, x, y, size) {
  panel(g, x, y, size, size + 26, { accent: '#9aa4ff' });
  text(g, `${session.def.channel.name} CHART`, x + 10, y + 21, { size: 16, weight: 800, color: C.amber });
  text(g, `${m.boatsHome}/${m.boatsTotal} HOME · ${m.lightsLit}/${m.lightsTotal} LIT`, x + size - 10, y + 21, { size: 15, weight: 800, color: C.teal, align: 'right' });
  const pad = 8;
  const mx = x + pad;
  const my = y + 30;
  const ms = size - pad * 2;
  const view = MAP_HALF * 0.86;
  const toPx = (wx, wz) => [mx + ((wx + view) / (view * 2)) * ms, my + ((wz + view) / (view * 2)) * ms];
  const coast = session.world.coast;
  const cvs = paintCoast(coast);
  const crop = (coast.n * (1 - 0.86)) / 2;
  g.save();
  g.beginPath();
  g.rect(mx, my, ms, ms);
  g.clip();
  g.imageSmoothingEnabled = true;
  g.drawImage(cvs, crop, crop, coast.n - crop * 2, coast.n - crop * 2, mx, my, ms, ms);
  // the Morran: hatched beyond its front line
  const f = m.gale.chartLine;
  if (f) {
    const [ax, ay] = toPx(f.ax, f.az);
    const [bx, by] = toPx(f.bx, f.bz);
    const [cx2, cy2] = toPx(f.cx, f.cz);
    const [dx2, dy2] = toPx(f.dx, f.dz);
    g.fillStyle = 'rgba(70, 74, 120, 0.55)';
    g.beginPath();
    g.moveTo(ax, ay);
    g.lineTo(bx, by);
    g.lineTo(dx2, dy2);
    g.lineTo(cx2, cy2);
    g.closePath();
    g.fill();
    g.strokeStyle = '#b8bcff';
    g.lineWidth = 2.5;
    g.setLineDash([7, 4]);
    g.beginPath();
    g.moveTo(ax, ay);
    g.lineTo(bx, by);
    g.stroke();
    g.setLineDash([]);
  }
  // fairway
  g.strokeStyle = 'rgba(255, 220, 140, 0.75)';
  g.lineWidth = 1.5;
  g.setLineDash([4, 3]);
  g.beginPath();
  session.def.channel.path.forEach((p, i) => {
    const [px, py] = toPx(p.x, p.z);
    if (i) g.lineTo(px, py);
    else g.moveTo(px, py);
  });
  g.stroke();
  g.setLineDash([]);
  for (const r of session.world.reefs) {
    const [rx, ry] = toPx(r.x, r.z);
    g.fillStyle = 'rgba(230, 240, 240, 0.7)';
    g.fillRect(rx - 1, ry - 1, 2, 2);
  }
  for (const mk of m.marks) {
    const [px, py] = toPx(mk.x, mk.z);
    g.fillStyle = mk.next ? C.amber : 'rgba(255,255,255,0.6)';
    g.fillRect(px - 3, py - 3, 6, 6);
  }
  // lights: lit ones throw a sector
  for (const l of m.lights) {
    const [lx, ly] = toPx(l.x, l.z);
    if (l.lit) {
      const a = ((l.sweepDeg - 90) * Math.PI) / 180;
      const grad = g.createRadialGradient(lx, ly, 2, lx, ly, 48);
      grad.addColorStop(0, 'rgba(255, 236, 170, 0.9)');
      grad.addColorStop(1, 'rgba(255, 236, 170, 0)');
      g.fillStyle = grad;
      for (const off of [0, Math.PI]) {
        g.beginPath();
        g.moveTo(lx, ly);
        g.arc(lx, ly, 48, a + off - 0.16, a + off + 0.16);
        g.closePath();
        g.fill();
      }
    }
    g.fillStyle = l.lit ? '#ffe9a0' : '#6a7078';
    g.strokeStyle = C.ink;
    g.lineWidth = 2;
    g.beginPath();
    g.arc(lx, ly, 5, 0, Math.PI * 2);
    g.stroke();
    g.fill();
    text(g, l.short, lx + 7, ly - 5, { size: 12, weight: 800, color: l.lit ? '#ffe9a0' : '#aab0b8' });
  }
  for (const b of m.boats) {
    if (b.state === 'waiting' || b.state === 'home') continue;
    const [bx, by] = toPx(b.x, b.z);
    g.fillStyle = b.state === 'aground' ? C.red : b.lit ? '#fff1c8' : '#ff9a5a';
    g.beginPath();
    g.arc(bx, by, 4, 0, Math.PI * 2);
    g.fill();
    text(g, b.short, bx + 6, by + 12, { size: 11, weight: 800, color: b.lit ? '#fff1c8' : '#ffb08a' });
  }
  // aircraft arrow
  const [ax, ay] = toPx(m.x, m.z);
  g.translate(ax, ay);
  g.rotate((m.headingDeg * Math.PI) / 180);
  g.fillStyle = C.yellow;
  g.strokeStyle = C.ink;
  g.lineWidth = 2;
  g.beginPath();
  g.moveTo(0, -10);
  g.lineTo(7, 8);
  g.lineTo(0, 4);
  g.lineTo(-7, 8);
  g.closePath();
  g.stroke();
  g.fill();
  g.restore();
  g.strokeStyle = 'rgba(255,255,255,0.25)';
  g.strokeRect(mx + 0.5, my + 0.5, ms - 1, ms - 1);
  text(g, 'N', mx + ms - 12, my + 16, { size: 14, weight: 800, color: C.text, align: 'center' });
  text(g, `WIND ${String(Math.round(m.windFromDeg)).padStart(3, '0')}° ${Math.round(m.windKt)} KT`, mx + 6, my + ms - 8, { size: 13, weight: 800, color: C.teal });
}
