// A herring boat of the Caird fleet: a beamy wooden hull in its own colour, a white wheelhouse
// with lit windows, a mast with a white masthead light, red to port and green to starboard,
// and a fan of wake behind it. Points along +z (its bow) before it is turned.
import * as THREE from 'three';
import { mergeGeometries, paintGeometry } from '../world/geometryMerge.js';
import { glowSprite } from '../world/glowTexture.js';

export function buildFishingBoat(hullColor) {
  const group = new THREE.Group();
  const parts = [];
  const hull = new THREE.BoxGeometry(5.6, 2.6, 16).toNonIndexed();
  const p = hull.attributes.position;
  for (let v = 0; v < p.count; v++) {
    const z = p.getZ(v);
    const y = p.getY(v);
    // taper the bow and narrow the keel
    const bow = z > 3 ? 1 - ((z - 3) / 5) * 0.85 : 1;
    const keel = y < 0 ? 0.55 : 1;
    p.setX(v, p.getX(v) * bow * keel);
    if (z > 5 && y > 0) p.setY(v, y + 0.9);
  }
  hull.translate(0, 0.7, 0);
  paintGeometry(hull, hullColor);
  const rail = new THREE.BoxGeometry(5.8, 0.35, 12).toNonIndexed();
  rail.translate(0, 2.1, -1);
  paintGeometry(rail, 0xe8e0d0);
  const house = new THREE.BoxGeometry(3.4, 2.6, 4).toNonIndexed();
  house.translate(0, 3.3, -3);
  paintGeometry(house, 0xf2efe6);
  const roof = new THREE.BoxGeometry(3.8, 0.3, 4.4).toNonIndexed();
  roof.translate(0, 4.7, -3);
  paintGeometry(roof, 0x3a3a3a);
  const mast = new THREE.CylinderGeometry(0.15, 0.2, 9, 5).toNonIndexed();
  mast.translate(0, 6.5, 1.5);
  paintGeometry(mast, 0x5a4a3a);
  const boom = new THREE.CylinderGeometry(0.1, 0.1, 6, 4).toNonIndexed();
  boom.rotateX(Math.PI / 2.6);
  boom.translate(0, 5.2, -1);
  paintGeometry(boom, 0x5a4a3a);
  parts.push(hull, rail, house, roof, mast, boom);
  const body = new THREE.Mesh(mergeGeometries(parts), new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true }));
  body.geometry.computeVertexNormals();
  group.add(body);
  const win = new THREE.Mesh(new THREE.BoxGeometry(3.5, 0.7, 4.1), new THREE.MeshBasicMaterial({ color: 0xffd27a }));
  win.position.set(0, 3.9, -3);
  group.add(win);
  const light = (color, x, y, z, s) => {
    const sp = glowSprite(color, s * 1.6);
    sp.position.set(x, y, z);
    group.add(sp);
  };
  light(0xfff4d8, 0, 11.2, 1.5, 16);
  light(0xff4030, -2, 4.4, -1.2, 9);
  light(0x40ff80, 2, 4.4, -1.2, 9);
  // wake: a white fan spreading astern
  const wakeGeo = new THREE.BufferGeometry();
  wakeGeo.setAttribute('position', new THREE.Float32BufferAttribute([-2.6, 0.2, -6, 2.6, 0.2, -6, -16, 0.2, -70, 2.6, 0.2, -6, 16, 0.2, -70, -16, 0.2, -70], 3));
  wakeGeo.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 1, 0, 0, 1, 1, 0, 1, 1, 0, 1], 2));
  const wake = new THREE.Mesh(
    wakeGeo,
    new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms: { strength: { value: 1 } },
      vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
      fragmentShader: 'uniform float strength; varying vec2 vUv; void main(){ float edge = 1.0 - abs(vUv.x - 0.5) * 2.0; float a = strength * (1.0 - vUv.y) * (0.35 + 0.65 * smoothstep(0.0, 0.5, 1.0 - edge)); gl_FragColor = vec4(vec3(0.9, 0.95, 0.95), a * 0.75); }',
    }),
  );
  group.add(wake);
  group.userData.wake = wake;
  return group;
}
