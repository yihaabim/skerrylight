// The sortie board, the game's front page and its proof of scope: SKERRYLIGHT, the trade-off,
// six sortie cards — each with a chart painted from that sortie's own islands, Sound, lights and
// boats — and the scope panel, every number counted from the sortie files and the systems.
import { C } from '../hud/hudTheme.js';
import { panel, text, keyCap, wrapText } from '../hud/panelDrawing.js';
import { createCoast, MAP_HALF } from '../world/coastHeight.js';
import { PALETTES } from '../world/stormPalette.js';
import { campaignScope } from '../sorties/campaignScope.js';
import { SURFACES } from '../systems/damageModel.js';

const charts = new Map();

function chartFor(def) {
  if (charts.has(def.id)) return charts.get(def.id);
  const coast = createCoast(def);
  const c = document.createElement('canvas');
  c.width = c.height = 120;
  const g = c.getContext('2d');
  const img = g.createImageData(120, 120);
  const pal = PALETTES[def.palette];
  const sea = [(pal.seaDeep >> 16) & 255, (pal.seaDeep >> 8) & 255, pal.seaDeep & 255];
  for (let j = 0; j < 120; j++) {
    for (let i = 0; i < 120; i++) {
      const x = -MAP_HALF * 0.86 + (i / 120) * MAP_HALF * 1.72;
      const z = -MAP_HALF * 0.86 + (j / 120) * MAP_HALF * 1.72;
      const h = coast.heightAt(x, z);
      const o = (j * 120 + i) * 4;
      const rgb = h > 0 ? [110 + Math.min(70, h * 0.5), 120 + Math.min(50, h * 0.3), 86] : h > -8 ? [70, 140, 146] : sea.map((v) => v * 1.3 + 10);
      img.data[o] = rgb[0];
      img.data[o + 1] = rgb[1];
      img.data[o + 2] = rgb[2];
      img.data[o + 3] = 255;
    }
  }
  g.putImageData(img, 0, 0);
  const px = (x) => ((x + MAP_HALF * 0.86) / (MAP_HALF * 1.72)) * 120;
  g.strokeStyle = 'rgba(255, 220, 140, 0.9)';
  g.setLineDash([3, 2]);
  g.beginPath();
  def.channel.path.forEach((p, i) => (i ? g.lineTo(px(p.x), px(p.z)) : g.moveTo(px(p.x), px(p.z))));
  g.stroke();
  g.setLineDash([]);
  for (const l of def.lights) {
    g.fillStyle = l.lit ? '#ffe9a0' : '#8a9098';
    g.beginPath();
    g.arc(px(l.x), px(l.z), 3.5, 0, Math.PI * 2);
    g.fill();
  }
  charts.set(def.id, c);
  return c;
}

export function drawSortieBoard(g, sorties, selected, best = {}) {
  const bg = g.createLinearGradient(0, 0, 0, 800);
  bg.addColorStop(0, 'rgba(14, 22, 34, 0.80)');
  bg.addColorStop(1, 'rgba(8, 12, 18, 0.92)');
  g.fillStyle = bg;
  g.fillRect(0, 0, 1280, 800);
  text(g, 'SKERRYLIGHT', 60, 104, { size: 92, weight: 800, color: '#fff1c8' });
  text(g, 'Hold the beam on the boats — or break off and relight the rock', 64, 146, { size: 28, weight: 800, color: C.amber });
  text(g, 'PETREL 4 · SKERRY LIGHTS SERVICE · THE HARROW SKERRIES · AGAINST THE MORRAN', 64, 178, { size: 18, weight: 700, color: C.dim });
  // sortie cards: 3 x 2
  sorties.forEach((def, i) => {
    const col = i % 3;
    const row = Math.floor(i / 3);
    const x = 60 + col * 258;
    const y = 206 + row * 278;
    const sel = i === selected;
    panel(g, x, y, 246, 266, { accent: sel ? C.amber : 'rgba(255,255,255,0.25)', edge: sel ? C.edgeHot : undefined });
    g.drawImage(chartFor(def), x + 10, y + 10, 120, 120);
    text(g, `SORTIE ${def.number}`, x + 140, y + 30, { size: 15, weight: 800, color: C.amber });
    text(g, def.clock, x + 236, y + 30, { size: 15, weight: 800, color: C.dim, align: 'right' });
    wrapText(g, def.name, x + 140, y + 56, 104, 22, { size: def.name.length > 14 ? 18 : 21, weight: 800, color: C.text, maxLines: 2 });
    text(g, `${def.boats.length} ${def.boats.length === 1 ? 'BOAT' : 'BOATS'}`, x + 140, y + 104, { size: 15, weight: 800, color: C.teal });
    const dark = def.lights.filter((l) => !l.lit).length;
    text(g, dark === 0 ? 'ALL LIT' : `${dark} DARK ${dark === 1 ? 'LIGHT' : 'LIGHTS'}`, x + 140, y + 124, { size: 15, weight: 800, color: '#c8ccd8' });
    wrapText(g, def.brief, x + 12, y + 156, 222, 19, { size: 16, weight: 700, color: C.text, maxLines: 2 });
    text(g, `WIND ${def.wind.fromDeg}°/${def.wind.speedKt} · MORRAN ${Math.round((def.gale.speedMpm * 60) / 1000)} KM/H`, x + 12, y + 206, { size: 14, weight: 800, color: C.dim });
    text(g, `${def.goals.length} GOALS · PAR ${Math.floor(def.parSeconds / 60)} MIN · FUEL ${Math.round(def.start.fuel * 100)}%`, x + 12, y + 228, { size: 14, weight: 800, color: C.dim });
    text(g, best[def.id] ? `BEST ${best[def.id]}` : sel ? 'ENTER TO FLY' : '', x + 12, y + 254, { size: 15, weight: 800, color: sel ? C.amber : C.green });
  });
  // scope panel
  const scope = campaignScope(sorties);
  const c = scope.counts;
  panel(g, 850, 206, 370, 544, { accent: C.teal });
  text(g, 'WHAT IS IN THE GAME', 870, 238, { size: 20, weight: 800, color: C.teal });
  const rows = [
    [c.sorties, 'sorties, one file each'],
    [c.lights, 'lighthouses to relight or fly by'],
    [c.islands, 'islands and skerries'],
    [c.boats, 'boats to bring home'],
    [c.marks, 'channel marks to light'],
    [c.goals, 'goals across the campaign'],
    [SURFACES.length, 'damage zones with effects'],
    [2, 'landing surfaces: sea and runway'],
    [8, 'crash causes, each with a FIX'],
    [4, 'weathers: gale, calm, night, grey'],
  ];
  rows.forEach(([n, label], i) => {
    const ry = 280 + i * 34;
    text(g, String(n), 900, ry, { size: 28, weight: 800, color: '#fff1c8', align: 'right' });
    text(g, label, 914, ry - 2, { size: 18, weight: 700, color: C.text });
  });
  text(g, 'Every number above is counted', 870, 640, { size: 15, weight: 700, color: C.dim });
  text(g, 'from the sortie files at load.', 870, 660, { size: 15, weight: 700, color: C.dim });
  let kx = 870;
  for (const [k, label] of [['← →', 'choose'], ['ENTER', 'fly']]) {
    kx += keyCap(g, k, kx, 716, { size: 16 }) + 8;
    text(g, label, kx, 721, { size: 18, weight: 800, color: C.text });
    kx += 90;
  }
}
