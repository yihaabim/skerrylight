// Labels pinned to the 3D world: the boat in the lamp with its distance to the reef, the next
// mark, the dark light's landing lane, the harbour and the strip — projected from the camera
// each frame so they sit on the thing they name.
import * as THREE from 'three';
import { C } from './hudTheme.js';
import { haloText, roundRect, text } from './panelDrawing.js';
import { DESIGN_W, DESIGN_H } from './hudTheme.js';

const v = new THREE.Vector3();

export function project(camera, x, y, z) {
  v.set(x, y, z).project(camera);
  if (v.z > 1) return null;
  return { x: (v.x * 0.5 + 0.5) * DESIGN_W, y: (-v.y * 0.5 + 0.5) * DESIGN_H };
}

// boxes drawn this frame, so a later (lower-priority) label never lands on an earlier one
const drawn = [];
function overlaps(x, y, w, h) {
  if (drawn.some((b) => x < b.x + b.w + 4 && x + w + 4 > b.x && y < b.y + b.h + 2 && y + h + 2 > b.y)) return true;
  drawn.push({ x, y, w, h });
  return false;
}

function tag(g, p, title, sub, color) {
  g.font = '800 18px "Barlow Condensed", sans-serif';
  const w = Math.max(g.measureText(title).width, (g.font = '700 15px "Barlow Condensed", sans-serif', g.measureText(sub).width)) + 20;
  // the box stays between the speed and altitude tapes; the stem still points at the thing
  const x = Math.round(Math.min(Math.max(p.x - w / 2, 404), 896 - w));
  const y = Math.round(p.y - 64);
  if (overlaps(x, y, w, 44)) return;
  roundRect(g, x, y, w, 44, 5);
  g.fillStyle = 'rgba(8, 13, 18, 0.82)';
  g.fill();
  g.strokeStyle = color;
  g.lineWidth = 2;
  g.stroke();
  g.beginPath();
  g.moveTo(p.x, y + 44);
  g.lineTo(p.x, p.y - 4);
  g.strokeStyle = color;
  g.stroke();
  const cx = x + w / 2;
  text(g, title, cx, y + 19, { size: 18, weight: 800, color, align: 'center' });
  text(g, sub, cx, y + 37, { size: 15, weight: 700, color: C.text, align: 'center' });
}

/** `reserved`: screen boxes already taken this frame (the popups' band), kept clear of labels. */
export function drawWorldMarkers(g, m, camera, reserved = []) {
  drawn.length = 0;
  drawn.push(...reserved);
  for (const mk of m.markers) {
    const p = project(camera, mk.x, mk.y, mk.z);
    if (!p || p.x < 360 || p.x > 940 || p.y < 110 || p.y > 600) continue;
    if (mk.kind === 'tag') tag(g, p, mk.title, mk.sub, mk.color);
    else {
      const size = mk.size ?? 17;
      g.font = `800 ${size}px "Barlow Condensed", sans-serif`;
      const w = g.measureText(mk.title).width;
      const x = Math.min(Math.max(p.x - w / 2, 404), 896 - w);
      if (!overlaps(x, p.y - size, w, size + 4)) haloText(g, mk.title, x + w / 2, p.y, { size, color: mk.color });
    }
  }
}
