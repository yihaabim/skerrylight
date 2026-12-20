// The sky: a painted gradient dome from the sortie's palette with a soft sun and its glow,
// plus distant blue ranges on the horizon so the valley never ends at a hard edge.
import * as THREE from 'three';
import { makeRng } from '../core/seededRandom.js';
import { DEG } from '../core/mathUtil.js';

export function sunDirection(palette) {
  const az = palette.sunAzimuth * DEG;
  const el = palette.sunElevation * DEG;
  return new THREE.Vector3(Math.sin(az) * Math.cos(el), Math.sin(el), -Math.cos(az) * Math.cos(el)).normalize();
}

export function buildSkyDome(palette) {
  const geo = new THREE.SphereGeometry(30000, 48, 24);
  const mat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    fog: false,
    uniforms: {
      top: { value: new THREE.Color(palette.skyTop) },
      mid: { value: new THREE.Color(palette.skyMid) },
      horizon: { value: new THREE.Color(palette.horizon) },
      sunColor: { value: new THREE.Color(palette.sun) },
      sunDir: { value: sunDirection(palette) },
    },
    vertexShader: `
      varying vec3 vDir;
      void main() {
        vDir = normalize(position);
        vec4 p = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        gl_Position = p.xyww;
      }`,
    fragmentShader: `
      uniform vec3 top; uniform vec3 mid; uniform vec3 horizon; uniform vec3 sunColor; uniform vec3 sunDir;
      varying vec3 vDir;
      void main() {
        float e = clamp(vDir.y, -0.2, 1.0);
        vec3 c = mix(horizon, mid, smoothstep(0.0, 0.22, e));
        c = mix(c, top, smoothstep(0.18, 0.75, e));
        c = mix(c, horizon * 0.85, smoothstep(0.0, -0.2, e));
        float s = max(dot(normalize(vDir), sunDir), 0.0);
        c += sunColor * (pow(s, 900.0) * 2.4 + pow(s, 24.0) * 0.35 + pow(s, 4.0) * 0.12);
        gl_FragColor = vec4(c, 1.0);
        #include <colorspace_fragment>
      }`,
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.renderOrder = -10;
  mesh.frustumCulled = false;
  return mesh;
}

/** Far islands on the horizon all round, coloured into the haze: dark crests fading to fog at the sea. */
export function buildDistantIsles(palette, seed) {
  const rng = makeRng(seed + 991);
  const group = new THREE.Group();
  const fog = new THREE.Color(palette.fog);
  const layers = [
    { radius: 9800, lo: -40, hi: 230, crest: new THREE.Color(palette.skyTop).lerp(fog, 0.35).multiplyScalar(0.8) },
    { radius: 13500, lo: -20, hi: 420, crest: new THREE.Color(palette.skyMid).lerp(fog, 0.35) },
  ];
  for (const [li, L] of layers.entries()) {
    const pts = 120;
    const heights = [];
    for (let i = 0; i < pts; i++) {
      const a = (i / pts) * Math.PI * 2;
      const n = 0.5 + 0.3 * Math.sin(a * 3 + seed) + 0.2 * Math.sin(a * 7 + li * 2) + 0.25 * (rng.next() - 0.5);
      heights.push(L.lo + (L.hi - L.lo) * Math.max(0, Math.min(1, n)));
    }
    const positions = [];
    const colors = [];
    for (let i = 0; i < pts; i++) {
      const a0 = (i / pts) * Math.PI * 2;
      const a1 = ((i + 1) / pts) * Math.PI * 2;
      const h0 = heights[i];
      const h1 = heights[(i + 1) % pts];
      const p0 = [Math.sin(a0) * L.radius, -60, -Math.cos(a0) * L.radius];
      const p1 = [Math.sin(a1) * L.radius, -60, -Math.cos(a1) * L.radius];
      const q0 = [Math.sin(a0) * L.radius, h0, -Math.cos(a0) * L.radius];
      const q1 = [Math.sin(a1) * L.radius, h1, -Math.cos(a1) * L.radius];
      positions.push(...p0, ...q0, ...p1, ...q0, ...q1, ...p1);
      const f = [fog.r, fog.g, fog.b];
      const c = [L.crest.r, L.crest.g, L.crest.b];
      colors.push(...f, ...c, ...f, ...c, ...c, ...f);
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
    const mat = new THREE.MeshBasicMaterial({ vertexColors: true, fog: false, side: THREE.DoubleSide });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.renderOrder = -9 + li;
    group.add(mesh);
  }
  return group;
}
