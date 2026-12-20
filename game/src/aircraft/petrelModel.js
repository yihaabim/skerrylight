// PETREL 4, the Skerry Lights Service amphibian: a boat hull with a step, a high straight
// mainplane, two radial engines with spinning props, tip floats, a T-tail and the keeper's lamp
// in its belly turret. Built from shaped primitives in the service's white over red.
import * as THREE from 'three';
import { paintGeometry, mergeGeometries } from '../world/geometryMerge.js';
import { buildPropellerDisc } from './propellerDiscs.js';

const YELLOW = 0xf3efe6; // upper surfaces: service white
const RED = 0xc8392a;
const WHITE = 0x1f3550; // cheat line and upper planes: navy
const GREY = 0x51565c;
const DARK = 0x23272c;
const GLASS = 0x2a4a5a;

/** A lofted hull: circles of varying radius and height along the length, with a flat boat bottom. */
function hullGeometry() {
  const stations = [
    // z (forward is -z), half width, top, bottom
    [-9.5, 0.2, 0.2, 0.0],
    [-8.8, 0.9, 1.0, -0.55],
    [-7.4, 1.35, 1.55, -1.05],
    [-5.0, 1.55, 1.75, -1.25],
    [-1.0, 1.6, 1.8, -1.3],
    [1.4, 1.55, 1.75, -1.3],
    [1.6, 1.5, 1.72, -0.95], // the step
    [5.0, 1.2, 1.55, -0.55],
    [8.0, 0.8, 1.35, 0.1],
    [10.6, 0.35, 1.25, 0.75],
  ];
  const seg = 14;
  const pos = [];
  const ring = (st) => {
    const [z, w, top, bot] = st;
    const pts = [];
    for (let k = 0; k <= seg; k++) {
      const a = (k / seg) * Math.PI * 2;
      const x = Math.sin(a) * w;
      const yUp = Math.cos(a);
      let y = yUp > 0 ? yUp * top : -yUp * bot;
      if (yUp < -0.55) y = bot + (Math.abs(x) / w) * 0.25; // vee bottom
      pts.push([x, y, z]);
    }
    return pts;
  };
  const rings = stations.map(ring);
  for (let r = 0; r < rings.length - 1; r++) {
    const A = rings[r];
    const B = rings[r + 1];
    for (let k = 0; k < seg; k++) {
      pos.push(...A[k], ...B[k], ...A[k + 1], ...A[k + 1], ...B[k], ...B[k + 1]);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.computeVertexNormals();
  // paint: white above the waterline, red belly, navy cheat line
  const col = new Float32Array(pos.length);
  const y = new THREE.Color(YELLOW);
  const rd = new THREE.Color(RED);
  const wh = new THREE.Color(WHITE);
  for (let i = 0; i < pos.length / 3; i++) {
    const py = pos[i * 3 + 1];
    const c = py < -0.25 ? rd : py < 0.05 ? wh : y;
    col[i * 3] = c.r;
    col[i * 3 + 1] = c.g;
    col[i * 3 + 2] = c.b;
  }
  g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  return g;
}

function box(w, h, d, x, y, z, color, rx = 0, ry = 0, rz = 0) {
  const g = new THREE.BoxGeometry(w, h, d).toNonIndexed();
  g.rotateX(rx);
  g.rotateY(ry);
  g.rotateZ(rz);
  g.translate(x, y, z);
  return paintGeometry(g, color);
}

function cyl(rt, rb, len, x, y, z, color, seg = 10, axis = 'z') {
  const g = new THREE.CylinderGeometry(rt, rb, len, seg).toNonIndexed();
  if (axis === 'z') g.rotateX(Math.PI / 2);
  if (axis === 'x') g.rotateZ(Math.PI / 2);
  g.translate(x, y, z);
  return paintGeometry(g, color);
}

export function buildPetrelModel() {
  const root = new THREE.Group();
  const parts = [hullGeometry()];
  // mainplane: high, straight, a thicker root and red tips
  parts.push(box(31, 0.42, 3.6, 0, 2.55, -1.2, YELLOW));
  parts.push(box(12, 0.62, 3.9, 0, 2.5, -1.25, YELLOW));
  parts.push(box(31.2, 0.1, 0.5, 0, 2.62, -2.9, RED)); // leading-edge stripe
  parts.push(box(3.2, 0.44, 3.0, 15.4, 2.55, -1.1, RED));
  parts.push(box(3.2, 0.44, 3.0, -15.4, 2.55, -1.1, RED));
  parts.push(box(2.2, 1.0, 3.2, 0, 2.05, -1.2, YELLOW)); // pylon fairing
  // engine nacelles
  for (const side of [-1, 1]) {
    parts.push(cyl(0.95, 0.8, 4.6, side * 4.4, 2.35, -2.6, RED, 12));
    parts.push(cyl(1.02, 1.02, 0.6, side * 4.4, 2.35, -4.75, YELLOW, 12)); // cowl ring
    parts.push(cyl(0.35, 0.35, 0.9, side * 4.4, 2.35, -5.2, DARK, 8)); // spinner base
    // wingtip floats with struts
    parts.push(cyl(0.35, 0.28, 3.4, side * 12.5, 0.2, -1.0, YELLOW, 8));
    parts.push(box(0.18, 2.3, 0.4, side * 12.5, 1.35, -1.0, GREY));
  }
  // tail: fin, T stabiliser
  parts.push(box(0.35, 4.4, 3.0, 0, 3.4, 9.0, YELLOW, 0, 0, 0));
  parts.push(box(0.37, 1.2, 2.6, 0, 5.4, 9.3, RED));
  parts.push(box(9.4, 0.3, 2.2, 0, 5.75, 9.6, YELLOW));
  parts.push(box(1.6, 0.3, 2.2, 4.0, 5.76, 9.6, RED));
  parts.push(box(1.6, 0.3, 2.2, -4.0, 5.76, 9.6, RED));
  // the keeper's lamp turret under the nose
  parts.push(cyl(0.7, 0.8, 0.8, 0, -1.25, -4.4, DARK, 10, 'y'));
  // cockpit glazing and scoop doors
  parts.push(box(2.3, 0.75, 1.6, 0, 1.6, -6.9, GLASS, -0.35));
  parts.push(box(0.9, 0.12, 2.4, 0.55, -1.32, 0.4, DARK));
  parts.push(box(0.9, 0.12, 2.4, -0.55, -1.32, 0.4, DARK));
  // the livery is high-visibility paint: it keeps a little of its own colour even in the storm
  // dark, so the aircraft reads against the sea (a share of each vertex colour added as glow)
  const liveryMat = new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true });
  liveryMat.onBeforeCompile = (shader) => {
    shader.fragmentShader = shader.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n  totalEmissiveRadiance += vColor.rgb * 0.3;');
  };
  const airframe = new THREE.Mesh(mergeGeometries(parts.map((p) => (p.index ? p.toNonIndexed() : p))), liveryMat);
  airframe.geometry.computeVertexNormals();
  root.add(airframe);

  // tail number decal
  const decal = document.createElement('canvas');
  decal.width = 256;
  decal.height = 64;
  const g = decal.getContext('2d');
  g.fillStyle = '#1f3550';
  g.font = 'bold 44px sans-serif';
  g.textAlign = 'center';
  g.fillText('P4 · SLS', 128, 46);
  const tex = new THREE.CanvasTexture(decal);
  tex.colorSpace = THREE.SRGBColorSpace;
  for (const side of [-1, 1]) {
    const d = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 0.8), new THREE.MeshBasicMaterial({ map: tex, transparent: true, side: THREE.DoubleSide }));
    d.position.set(side * 1.62, 0.75, 4.2);
    d.rotation.y = side * Math.PI / 2;
    root.add(d);
  }

  const props = [];
  for (const side of [-1, 1]) {
    const p = buildPropellerDisc();
    p.position.set(side * 4.4, 2.35, -5.7);
    root.add(p);
    props.push(p);
  }
  root.userData.props = props;
  // the lamp's lens: a warm disc under the turret
  const lens = new THREE.Mesh(new THREE.CircleGeometry(0.62, 16).rotateX(Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xfff1c8 }));
  lens.position.set(0, -1.68, -4.4);
  root.add(lens);
  root.userData.lampOffset = new THREE.Vector3(0, -1.8, -4.4);
  return root;
}
