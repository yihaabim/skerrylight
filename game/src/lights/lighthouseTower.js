// A Skerry light: a tapered white tower with red bands on its rock, the gallery, the lantern
// room and its dome. Lit, the lantern glows and two long beams sweep round; dark, the glass is
// black. relight() is what the keeper's crew does once PETREL 4 lands them at the rock.
import * as THREE from 'three';
import { mergeGeometries, paintGeometry } from '../world/geometryMerge.js';
import { LAMP_BEAM } from '../world/stormPalette.js';
import { glowSprite } from '../world/glowTexture.js';

const BAND_RED = 0xb8322a;
const WHITE = 0xf0ece2;

function towerGeometry(height) {
  const parts = [];
  const bands = 5;
  for (let b = 0; b < bands; b++) {
    const y0 = (b / bands) * height;
    const y1 = ((b + 1) / bands) * height;
    const r0 = 6.5 - (y0 / height) * 2.6;
    const r1 = 6.5 - (y1 / height) * 2.6;
    const seg = new THREE.CylinderGeometry(r1, r0, y1 - y0, 14, 1).toNonIndexed();
    seg.translate(0, (y0 + y1) / 2, 0);
    paintGeometry(seg, b % 2 === 1 ? BAND_RED : WHITE);
    parts.push(seg);
  }
  const base = new THREE.CylinderGeometry(9, 10, 3, 14).toNonIndexed();
  base.translate(0, 1.5, 0);
  paintGeometry(base, 0x77736a);
  const gallery = new THREE.CylinderGeometry(5.6, 5.6, 0.9, 16).toNonIndexed();
  gallery.translate(0, height + 0.45, 0);
  paintGeometry(gallery, 0x2c2c2c);
  const dome = new THREE.SphereGeometry(3.2, 12, 6, 0, Math.PI * 2, 0, Math.PI / 2).toNonIndexed();
  dome.translate(0, height + 5.6, 0);
  paintGeometry(dome, 0x2a2a2a);
  const vent = new THREE.ConeGeometry(0.8, 2, 8).toNonIndexed();
  vent.translate(0, height + 9.2, 0);
  paintGeometry(vent, 0x2a2a2a);
  const keeper = new THREE.BoxGeometry(9, 5, 7).toNonIndexed();
  keeper.translate(11, 2.5, 3);
  paintGeometry(keeper, WHITE);
  const roof = new THREE.BoxGeometry(9.6, 1.2, 7.6).toNonIndexed();
  roof.translate(11, 5.6, 3);
  paintGeometry(roof, 0x3a3a3a);
  parts.push(base, gallery, dome, vent, keeper, roof);
  return mergeGeometries(parts);
}

/** A long soft beam: a cone whose brightness fades with distance from the lantern. */
function beamMesh(length, spread) {
  const geo = new THREE.CylinderGeometry(1.2, spread, length, 18, 1, true);
  geo.translate(0, -length / 2, 0);
  geo.rotateX(-Math.PI / 2); // points along +z
  const mat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    uniforms: { color: { value: new THREE.Color(LAMP_BEAM) }, strength: { value: 0.9 }, len: { value: length } },
    vertexShader: `varying float vAlong; varying vec3 vN; varying vec3 vV;
      void main(){ vAlong = position.z; vec4 mv = modelViewMatrix * vec4(position,1.0);
        vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix * mv; }`,
    fragmentShader: `uniform vec3 color; uniform float strength; uniform float len; varying float vAlong; varying vec3 vN; varying vec3 vV;
      void main(){ float t = clamp(vAlong / len, 0.0, 1.0); float rim = 0.35 + 0.65 * pow(abs(dot(vN, vV)), 1.2);
        float a = strength * pow(1.0 - t, 1.3) * rim * smoothstep(0.0, 0.01, t); gl_FragColor = vec4(color * a, a); }`,
  });
  return new THREE.Mesh(geo, mat);
}

export function buildLighthouse(light, coast) {
  const group = new THREE.Group();
  const ground = Math.max(1, coast.heightAt(light.x, light.z));
  group.position.set(light.x, ground - 0.5, light.z);
  const height = light.towerM ?? 34;
  const tower = new THREE.Mesh(towerGeometry(height), new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true }));
  tower.geometry.computeVertexNormals();
  group.add(tower);
  const glassMat = new THREE.MeshBasicMaterial({ color: 0x101418 });
  const glass = new THREE.Mesh(new THREE.CylinderGeometry(3.1, 3.1, 4.4, 12, 1, true), glassMat);
  glass.position.y = height + 3.1;
  group.add(glass);
  const glow = glowSprite(0xffd890, 150, 0);
  glow.position.y = height + 3.1;
  group.add(glow);
  const head = new THREE.Group();
  head.position.y = height + 3.1;
  const beamA = beamMesh(light.rangeM ?? 2600, 150);
  const beamB = beamMesh(light.rangeM ?? 2600, 150);
  beamB.rotation.y = Math.PI;
  beamA.rotation.x = beamB.rotation.x = 0.035;
  head.add(beamA, beamB);
  group.add(head);
  const lamp = new THREE.PointLight(0xffd890, 0, 420, 1.6);
  lamp.position.y = height + 3.1;
  group.add(lamp);

  const state = { ...light, group, lit: !!light.lit, sweepDeg: light.sweepDeg ?? 0, height, top: ground + height + 3 };

  function show() {
    glassMat.color.setHex(state.lit ? 0xfff0c0 : 0x101418);
    glow.material.opacity = state.lit ? 0.95 : 0;
    head.visible = state.lit;
    lamp.intensity = state.lit ? 900 : 0;
  }

  /** Turn the head: a Skerry light turns once every `periodSec` (default 12 s). */
  state.update = function update(time) {
    state.sweepDeg = ((light.sweepDeg ?? 0) + (time / (light.periodSec ?? 12)) * 360) % 360;
    head.rotation.y = -(state.sweepDeg * Math.PI) / 180;
  };

  state.relight = function relight() {
    state.lit = true;
    show();
  };

  show();
  state.update(0);
  return state;
}
