// THE MORRAN, seen: the gale front as a wall of cloud standing on the sea — a billowing dark
// mass with a roll cloud along its foot, grey rain curtains hanging under it, copper light
// catching its edge, and lightning inside. It stands on the front line the gale model moves.
import * as THREE from 'three';

const NOISE = `
  float h21(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float vn(vec2 p){ vec2 i = floor(p); vec2 f = fract(p); f = f*f*(3.0-2.0*f);
    return mix(mix(h21(i), h21(i+vec2(1,0)), f.x), mix(h21(i+vec2(0,1)), h21(i+vec2(1,1)), f.x), f.y); }
  float fb(vec2 p){ float a = 0.5, s = 0.0; for (int k = 0; k < 5; k++){ s += a * vn(p); p *= 2.03; a *= 0.5; } return s; }
`;

export function buildMorranWall(palette) {
  const width = 36000;
  const height = 2600;
  const geo = new THREE.PlaneGeometry(width, height, 64, 8);
  // bend it into a shallow arc so it wraps the horizon
  const pos = geo.attributes.position;
  for (let v = 0; v < pos.count; v++) {
    const x = pos.getX(v);
    pos.setZ(v, -((x * x) / (2 * 26000)));
    pos.setY(v, pos.getY(v) + height / 2 - 60);
  }
  geo.computeVertexNormals();
  const mat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    fog: false,
    uniforms: {
      cloud: { value: new THREE.Color(palette.cloud) },
      lit: { value: new THREE.Color(palette.cloudLit) },
      fogC: { value: new THREE.Color(palette.fog) },
      time: { value: 0 },
      flash: { value: 0 },
      size: { value: new THREE.Vector2(width, height) },
    },
    vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: `${NOISE}
      uniform vec3 cloud; uniform vec3 lit; uniform vec3 fogC; uniform float time; uniform float flash; uniform vec2 size; varying vec2 vUv;
      void main(){
        vec2 p = vec2(vUv.x * size.x / 900.0, vUv.y * size.y / 900.0);
        float billow = fb(p * vec2(1.0, 1.3) + vec2(time * 0.01, 0.0));
        float towers = fb(vec2(p.x * 0.22, 7.0));
        // the ragged top edge of the cloud mass: anvils and towers along the front
        float top = 0.6 + 0.3 * towers + 0.09 * fb(vec2(p.x * 1.4, 1.0)) + 0.05 * fb(vec2(p.x * 4.5, 2.0 + time * 0.02)) - 0.12 * abs(vUv.x - 0.5);
        // cauliflower edge: the outline breaks into puffs, and the mass thins toward the top
        float puffs = fb(p * vec2(2.2, 2.6) + vec2(0.0, time * 0.015));
        float body = smoothstep(top, top - 0.09, vUv.y + 0.07 * (puffs - 0.5)) * (0.75 + 0.25 * smoothstep(top, top * 0.5, vUv.y));
        // the roll cloud at the foot, and rain curtains under it with gaps of sunset light between
        float shelfY = 0.2 + 0.025 * sin(p.x * 0.7);
        float shelf = smoothstep(0.06, 0.0, abs(vUv.y - shelfY));
        float curtain = smoothstep(0.45, 0.8, vn(vec2(p.x * 1.1, 0.5)));
        float rain = smoothstep(shelfY, 0.0, vUv.y) * (0.3 + 0.6 * curtain) * (0.7 + 0.3 * vn(vec2(p.x * 9.0, vUv.y * 3.0 + time * 0.4)));
        float a = max(body * (0.9 + 0.1 * billow), max(rain, shelf * 0.95));
        a *= smoothstep(0.0, 0.08, vUv.x) * smoothstep(1.0, 0.92, vUv.x);
        // dark, heavy body; billows catch a little light; the top edge glows copper from the low sun
        vec3 col = mix(cloud * 0.6, cloud * 2.1, smoothstep(0.2, 0.85, billow * 0.6 + puffs * 0.4) * smoothstep(0.0, 0.9, vUv.y / top));
        float rim = smoothstep(top - 0.14, top - 0.01, vUv.y);
        col = mix(col, lit * 1.25, rim * (0.45 + 0.5 * smoothstep(0.3, 0.7, billow)));
        col = mix(col, cloud * 0.25, shelf * 0.8);
        // under the shelf the low sun shines through the rain: copper curtains over a bright sea line
        float under = smoothstep(shelfY, 0.0, vUv.y);
        float streak = vn(vec2(p.x * 16.0, vUv.y * 1.2 + time * 0.5));
        col = mix(col, mix(fogC * 0.75, lit * 1.3, 0.25 + 0.45 * curtain * streak), under * 0.7);
        // the shelf's underside catches the same light
        col += lit * 0.35 * smoothstep(0.05, 0.0, abs(vUv.y - shelfY + 0.035));
        col += vec3(0.7, 0.75, 1.0) * flash * smoothstep(0.09, 0.0, distance(vUv * vec2(1.0, 0.35), vec2(0.428, 0.12))) * (0.3 + 0.7 * billow) * 1.1;
        gl_FragColor = vec4(col, a);
      }`,
  });
  const wall = new THREE.Mesh(geo, mat);
  wall.renderOrder = -5;

  // a lightning bolt: a jagged line that flashes now and then
  const boltPts = [];
  let bx = 0;
  for (let k = 0; k <= 14; k++) {
    boltPts.push(new THREE.Vector3(bx, 2600 - k * 190, 40));
    bx += Math.sin(k * 12.9898) * 140;
  }
  const bolt = new THREE.Line(new THREE.BufferGeometry().setFromPoints(boltPts), new THREE.LineBasicMaterial({ color: 0xeaf0ff, transparent: true, opacity: 0, fog: false }));
  bolt.position.x = -2600;
  bolt.renderOrder = -4;

  const group = new THREE.Group();
  group.add(wall, bolt);

  /** Stand the wall on the front line: `x, z` a point on it, `towardDeg` the way it travels. */
  // The wall is drawn nearer than the front really is (4 km plus a third of the distance), so the
  // Morran looms on the horizon long before it arrives; the HUD and the planner use the true distance.
  function place(x, z, towardDeg, fromX = x, fromZ = z) {
    const dx = x - fromX;
    const dz = z - fromZ;
    const d = Math.hypot(dx, dz);
    const k = d > 1 ? (4000 + d / 3) / d : 1;
    group.position.set(fromX + dx * k, 0, fromZ + dz * k);
    group.rotation.y = -((towardDeg + 180) * Math.PI) / 180;
  }

  /** Animate the cloud and fire the lightning on a fixed pattern from the sortie clock. */
  function update(time, forced) {
    mat.uniforms.time.value = time;
    const phase = time % 7.3;
    const f = forced ?? (phase < 0.12 ? 1 : phase > 0.25 && phase < 0.33 ? 0.7 : 0);
    mat.uniforms.flash.value = f;
    bolt.material.opacity = f;
  }

  return { group, place, update, setFlash: (f) => { mat.uniforms.flash.value = f; bolt.material.opacity = f; } };
}
