// The chase camera: sits behind and above PETREL 4, leads its turns instead of whipping round,
// stays level with the horizon while the aircraft banks, and never dips under the terrain.
import * as THREE from 'three';
import { DEG } from '../core/mathUtil.js';

export function createChaseCamera(aspect) {
  const camera = new THREE.PerspectiveCamera(58, aspect, 1, 40000);
  const state = { yaw: 0, ready: false, back: 36, up: 10, lookAhead: 60 };

  /** Place the camera for aircraft state `ac` (x,y,z,headingDeg,pitchDeg,bankDeg). */
  function follow(ac, terrain, dt = 1, opts = {}) {
    const back = opts.back ?? state.back;
    const up = opts.up ?? state.up;
    const side = opts.side ?? 0;
    const targetYaw = ac.headingDeg * DEG + (opts.yawOffset ?? 0) * DEG;
    if (!state.ready || dt >= 1) state.yaw = targetYaw;
    else {
      let d = targetYaw - state.yaw;
      while (d > Math.PI) d -= Math.PI * 2;
      while (d < -Math.PI) d += Math.PI * 2;
      state.yaw += d * Math.min(1, dt * 2.6);
    }
    state.ready = true;
    const fx = Math.sin(state.yaw);
    const fz = -Math.cos(state.yaw);
    const rx = -fz;
    const rz = fx;
    let cx = ac.x - fx * back + rx * side;
    let cz = ac.z - fz * back + rz * side;
    let cy = ac.y + up - Math.sin(ac.pitchDeg * DEG) * back * 0.5;
    const floor = terrain.surfaceAt(cx, cz) + 6;
    if (cy < floor) cy = floor;
    camera.position.set(cx, cy, cz);
    const ahead = opts.lookAhead ?? state.lookAhead;
    camera.lookAt(ac.x + fx * ahead, ac.y + (opts.lookUp ?? 2) + Math.sin(ac.pitchDeg * DEG) * ahead * 0.6, ac.z + fz * ahead);
    if (opts.roll) camera.rotateZ(opts.roll * DEG);
  }

  return { camera, follow, state };
}
