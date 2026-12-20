// The sea around the Skerries: cold green-black water that lightens over the reefs, foam
// along every shore and rock, whitecaps that thicken as THE MORRAN gets closer, rolling swell
// normals and the copper glitter of the low sun. One shader, reading the coast's own heights.
import * as THREE from 'three';
import { MAP_HALF } from '../world/coastHeight.js';
import { sunDirection } from '../world/horizonDome.js';

export function buildSeaSurface(coast, palette) {
  // the coast heights as a texture so the water knows its depth everywhere
  const n = coast.n;
  const data = new Uint8Array(n * n * 4);
  for (let k = 0; k < n * n; k++) {
    const depth = Math.max(0, Math.min(1, -coast.heights[k] / 40));
    const v = Math.round(depth * 255);
    data[k * 4] = v;
    data[k * 4 + 1] = coast.heights[k] > 0 ? 255 : 0;
    data[k * 4 + 2] = 0;
    data[k * 4 + 3] = 255;
  }
  const depthTex = new THREE.DataTexture(data, n, n, THREE.RGBAFormat);
  depthTex.magFilter = THREE.LinearFilter;
  depthTex.minFilter = THREE.LinearFilter;
  depthTex.needsUpdate = true;

  const size = MAP_HALF * 6;
  const geo = new THREE.PlaneGeometry(size, size, 1, 1);
  geo.rotateX(-Math.PI / 2);
  const mat = new THREE.ShaderMaterial({
    transparent: false,
    uniforms: {
      depthTex: { value: depthTex },
      mapHalf: { value: MAP_HALF },
      shallow: { value: new THREE.Color(palette.sea) },
      deep: { value: new THREE.Color(palette.seaDeep) },
      foam: { value: new THREE.Color(palette.foam) },
      horizon: { value: new THREE.Color(palette.horizon) },
      skyMid: { value: new THREE.Color(palette.skyMid) },
      sunDir: { value: sunDirection(palette) },
      sunColor: { value: new THREE.Color(palette.sun) },
      fogC: { value: new THREE.Color(palette.fog) },
      fogNear: { value: palette.fogNear },
      fogFar: { value: palette.fogFar },
      time: { value: 0 },
      rough: { value: 0.5 },
    },
    vertexShader: `varying vec3 vW; void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
    fragmentShader: `
      uniform sampler2D depthTex; uniform float mapHalf; uniform vec3 shallow; uniform vec3 deep; uniform vec3 foam;
      uniform vec3 horizon; uniform vec3 skyMid; uniform vec3 sunDir; uniform vec3 sunColor; uniform vec3 fogC;
      uniform float fogNear; uniform float fogFar; uniform float time; uniform float rough; varying vec3 vW;
      float h21(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float vn(vec2 p){ vec2 i = floor(p); vec2 f = fract(p); f = f*f*(3.0-2.0*f);
        return mix(mix(h21(i), h21(i+vec2(1,0)), f.x), mix(h21(i+vec2(0,1)), h21(i+vec2(1,1)), f.x), f.y); }
      float waves(vec2 p){
        return 0.5 * vn(p / 46.0 + vec2(time * 0.05, time * 0.03))
             + 0.3 * vn(p / 17.0 - vec2(time * 0.09, -time * 0.04))
             + 0.2 * vn(p / 6.0 + vec2(-time * 0.2, time * 0.15));
      }
      void main(){
        vec2 uv = (vW.xz + mapHalf) / (2.0 * mapHalf);
        vec4 d = texture2D(depthTex, clamp(uv, 0.0, 1.0));
        float depth = (uv.x < 0.0 || uv.x > 1.0 || uv.y < 0.0 || uv.y > 1.0) ? 1.0 : d.r;
        float e = 1.5;
        float hC = waves(vW.xz);
        vec3 nrm = normalize(vec3((hC - waves(vW.xz + vec2(e, 0.0))) * 2.2 * rough * 2.0, 1.0, (hC - waves(vW.xz + vec2(0.0, e))) * 2.2 * rough * 2.0));
        vec3 view = normalize(cameraPosition - vW);
        float fres = pow(1.0 - max(dot(nrm, view), 0.0), 4.0);
        vec3 water = mix(shallow * 1.25, deep, smoothstep(0.02, 0.55, depth));
        vec3 refl = mix(skyMid, horizon, 0.12);
        vec3 col = mix(water, refl, 0.08 + 0.5 * fres);
        vec3 hv = normalize(sunDir + view);
        float spec = pow(max(dot(nrm, hv), 0.0), 140.0);
        col += sunColor * spec * 1.6;
        // shore foam on the shallows, whitecaps out in the open
        float shore = smoothstep(0.09, 0.0, depth) * (0.55 + 0.45 * vn(vW.xz / 7.0 + time * 0.4));
        float caps = smoothstep(0.78 - rough * 0.18, 0.92, waves(vW.xz * 1.7 + 300.0)) * (0.35 + rough * 0.6);
        col = mix(col, foam, clamp(shore + caps * 0.7, 0.0, 0.9));
        float dist = length(vW - cameraPosition);
        float f = smoothstep(fogNear, fogFar, dist);
        gl_FragColor = vec4(mix(col, fogC, f), 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.y = 0;
  mesh.renderOrder = -1;

  function update(time, roughness) {
    mat.uniforms.time.value = time;
    mat.uniforms.rough.value = roughness;
  }

  return { mesh, update };
}
