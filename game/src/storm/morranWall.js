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
        // the ragged top edge of the cloud mass
        float top = 0.78 + 0.18 * fb(vec2(p.x * 0.35, 3.0)) - 0.1 * abs(vUv.x - 0.5);
        float body = smoothstep(top, top - 0.08, vUv.y);
        // the roll cloud at the foot and the rain curtains under it
        float shelf = smoothstep(0.30, 0.24, abs(vUv.y - 0.27 - 0.03 * sin(p.x * 0.7))) * 0.25;
        float rain = smoothstep(0.26, 0.0, vUv.y) * (0.55 + 0.45 * vn(vec2(p.x * 3.0, vUv.y * 2.0 + time * 0.3)));
        float a = max(body * (0.8 + 0.2 * billow), rain * 0.85);
        a *= smoothstep(0.0, 0.08, vUv.x) * smoothstep(1.0, 0.92, vUv.x);
        vec3 col = mix(cloud * 0.45, cloud * 1.7, smoothstep(0.3, 0.75, billow));
        col = mix(col, lit, smoothstep(top - 0.12, top, vUv.y) * 0.55 * smoothstep(0.2, 0.6, billow));
        col = mix(col, fogC * 0.8, smoothstep(0.32, 0.0, vUv.y) * 0.7);
        col += vec3(0.75, 0.8, 1.0) * flash * smoothstep(0.7, 0.2, distance(vUv, vec2(0.42, 0.45))) * (0.4 + 0.6 * billow);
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
  function place(x, z, towardDeg) {
    group.position.set(x, 0, z);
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
