// The keeper's lamp drawn: a cone of warm light from the belly of PETREL 4 down to the sea,
// brightest at the lamp, and an oval pool where it lands with the rain glittering in it.
import * as THREE from 'three';
import { LAMP_BEAM } from '../world/stormPalette.js';

export function buildLampBeam() {
  const group = new THREE.Group();
  const geo = new THREE.CylinderGeometry(0.02, 1, 1, 20, 1, true);
  geo.translate(0, -0.5, 0); // apex at the origin, opening down to y = -1
  const coneMat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    fog: false,
    uniforms: { color: { value: new THREE.Color(LAMP_BEAM) }, strength: { value: 0.7 } },
    vertexShader: 'varying float vT; varying vec3 vN; varying vec3 vV; void main(){ vT = -position.y; vec4 mv = modelViewMatrix * vec4(position,1.0); vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix * mv; }',
    fragmentShader: 'uniform vec3 color; uniform float strength; varying float vT; varying vec3 vN; varying vec3 vV; void main(){ float rim = 0.45 + 0.55 * pow(abs(dot(vN, vV)), 1.5); float a = 1.9 * strength * (0.35 + 0.65 * (1.0 - vT)) * rim; gl_FragColor = vec4(color * vec3(1.0, 0.86, 0.6) * a, a); }',
  });
  const cone = new THREE.Mesh(geo, coneMat);
  group.add(cone);
  const poolMat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    fog: false,
    uniforms: { color: { value: new THREE.Color(LAMP_BEAM) }, strength: { value: 0.8 } },
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
    fragmentShader: 'uniform vec3 color; uniform float strength; varying vec2 vUv; float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898,78.233))) * 43758.5453); } void main(){ float d = length(vUv - 0.5) * 2.0; float a = strength * smoothstep(1.0, 0.15, d); a *= 0.8 + 0.4 * h(floor(vUv * 90.0)); gl_FragColor = vec4(color * a, a); }',
  });
  const pool = new THREE.Mesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), poolMat);
  const spot = new THREE.SpotLight(0xfff1c8, 0, 1400, 0.2, 0.5, 1.2);
  const spotTarget = new THREE.Object3D();
  spot.target = spotTarget;

  /** Stretch the cone from the lamp at (ax, ay, az) to the pool at (px, py, pz). */
  function place(ax, ay, az, px, py, pz, strength) {
    const from = new THREE.Vector3(ax, ay, az);
    const to = new THREE.Vector3(px, py, pz);
    const len = from.distanceTo(to);
    const radius = Math.max(16, len * 0.085);
    cone.position.copy(from);
    cone.scale.set(radius, len, radius);
    cone.quaternion.setFromUnitVectors(new THREE.Vector3(0, -1, 0), to.clone().sub(from).normalize());
    coneMat.uniforms.strength.value = 0.35 + 0.65 * strength;
    const slope = Math.max(0.35, Math.abs(ay - py) / len);
    pool.position.set(px, py + 0.4, pz);
    const dir = Math.atan2(px - ax, pz - az);
    pool.rotation.set(0, dir, 0);
    pool.scale.set(radius * 2.2, 1, (radius * 2.2) / slope);
    poolMat.uniforms.strength.value = 0.45 + 0.9 * strength;
    spot.position.copy(from);
    spotTarget.position.copy(to);
    spot.intensity = 60000 * strength;
  }

  group.add(pool, spot, spotTarget);
  return { group, place };
}
