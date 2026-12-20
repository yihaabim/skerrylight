// The pilot's hands: keys and the mouse yoke turned into smoothed stick, rudder and throttle
// inputs, plus one-shot presses (lamp, plan, gear, flaps, water brake, camera, pause).
const HELD = new Set();
const PRESSED = [];

export function attachControls(target = window) {
  target.addEventListener('keydown', (e) => {
    if (!HELD.has(e.code)) PRESSED.push(e.code);
    HELD.add(e.code);
    if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) e.preventDefault();
  });
  target.addEventListener('keyup', (e) => HELD.delete(e.code));
  target.addEventListener('blur', () => HELD.clear());
  target.addEventListener('mousemove', (e) => {
    mouse.x = (e.clientX / window.innerWidth) * 2 - 1;
    mouse.y = (e.clientY / window.innerHeight) * 2 - 1;
  });
  target.addEventListener('mousedown', () => (mouse.active = !mouse.active));
}

export const mouse = { x: 0, y: 0, active: false };

export function createStick() {
  return { pitch: 0, roll: 0, yaw: 0, throttleDelta: 0 };
}

const toward = (v, target, rate, dt) => v + Math.max(-rate * dt, Math.min(rate * dt, target - v));

/** Read the held keys (and the yoke when it is on) into a smoothed stick. */
export function readStick(stick, dt) {
  const k = (...codes) => codes.some((c) => HELD.has(c));
  let pitch = (k('KeyS', 'ArrowDown') ? 1 : 0) - (k('KeyW', 'ArrowUp') ? 1 : 0);
  let roll = (k('KeyD', 'ArrowRight') ? 1 : 0) - (k('KeyA', 'ArrowLeft') ? 1 : 0);
  if (mouse.active) {
    pitch = Math.abs(mouse.y) > 0.05 ? mouse.y : pitch;
    roll = Math.abs(mouse.x) > 0.05 ? mouse.x : roll;
  }
  const yaw = (k('KeyE') ? 1 : 0) - (k('KeyQ') ? 1 : 0);
  stick.pitch = toward(stick.pitch, pitch, 4, dt);
  stick.roll = toward(stick.roll, roll, 4, dt);
  stick.yaw = toward(stick.yaw, yaw, 4, dt);
  stick.throttleDelta = (k('ShiftLeft', 'ShiftRight', 'Equal') ? 1 : 0) - (k('ControlLeft', 'ControlRight', 'Minus') ? 1 : 0);
  stick.waterBrake = k('KeyB');
  return stick;
}

/** Key presses since the last call, oldest first. */
export function takePresses() {
  return PRESSED.splice(0, PRESSED.length);
}
