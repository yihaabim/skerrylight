// The cockpit view: the pilot's eye in PETREL 4's left seat, rolling and pitching with the
// aircraft, so the Sound, the boat in the lamp and the horizon are seen as the pilot sees them.
import { DEG } from '../core/mathUtil.js';

export function placeCockpitCamera(camera, ac) {
  const h = ac.headingDeg * DEG;
  const fx = Math.sin(h);
  const fz = -Math.cos(h);
  camera.position.set(ac.x + fx * 6.4 - fz * 0.5, ac.y + 1.9, ac.z + fz * 6.4 + fx * 0.5);
  camera.rotation.set(ac.pitchDeg * DEG - 0.06, -h, -ac.bankDeg * DEG, 'YXZ');
}
