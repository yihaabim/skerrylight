// Spinning propellers: three dark blades plus a translucent blur disc whose opacity follows
// engine power, so the props read as running in a still screenshot.
import * as THREE from 'three';

export function buildPropellerDisc() {
  const group = new THREE.Group();
  const blades = new THREE.Group();
  const bladeMat = new THREE.MeshLambertMaterial({ color: 0x1e2226 });
  for (let k = 0; k < 3; k++) {
    const b = new THREE.Mesh(new THREE.BoxGeometry(0.28, 2.0, 0.06), bladeMat);
    b.position.y = 1.0;
    const arm = new THREE.Group();
    arm.rotation.z = (k / 3) * Math.PI * 2;
    arm.add(b);
    blades.add(arm);
  }
  const tipMat = new THREE.MeshBasicMaterial({ color: 0xf2d23a });
  for (let k = 0; k < 3; k++) {
    const t = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.25, 0.07), tipMat);
    t.position.y = 1.9;
    const arm = new THREE.Group();
    arm.rotation.z = (k / 3) * Math.PI * 2;
    arm.add(t);
    blades.add(arm);
  }
  group.add(blades);
  const disc = new THREE.Mesh(
    new THREE.CircleGeometry(2.05, 32),
    new THREE.MeshBasicMaterial({ color: 0xd8dde0, transparent: true, opacity: 0.22, depthWrite: false, side: THREE.DoubleSide }),
  );
  group.add(disc);
  const spinner = new THREE.Mesh(new THREE.ConeGeometry(0.42, 0.9, 10), new THREE.MeshLambertMaterial({ color: 0xc8392a }));
  spinner.rotation.x = -Math.PI / 2;
  spinner.position.z = -0.35;
  group.add(spinner);
  group.userData = { blades, disc };
  return group;
}

/** Turn the blades by engine rpm share (0..1) over dt seconds; brighten the blur with power. */
export function spinPropellers(props, power, dt, angle) {
  for (const p of props) {
    const { blades, disc } = p.userData;
    blades.rotation.z = angle * (1 + power * 3);
    disc.material.opacity = 0.12 + power * 0.22;
  }
}
