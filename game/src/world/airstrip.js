// The airstrip: a painted runway with numbers, threshold bars and centreline, edge lights,
// a hangar, a fuel bowser and a windsock that points down the Skell wind.
import * as THREE from 'three';

function runwayTexture(strip) {
  const cvs = document.createElement('canvas');
  cvs.width = 128;
  cvs.height = 1024;
  const g = cvs.getContext('2d');
  g.fillStyle = '#5a5e64';
  g.fillRect(0, 0, 128, 1024);
  for (let i = 0; i < 900; i++) {
    g.fillStyle = `rgba(${i % 2 ? 255 : 0},${i % 2 ? 255 : 0},${i % 2 ? 255 : 0},0.05)`;
    g.fillRect((i * 37) % 128, (i * 101) % 1024, 2, 3);
  }
  g.fillStyle = '#f2efe6';
  g.fillRect(4, 0, 3, 1024);
  g.fillRect(121, 0, 3, 1024);
  for (let y = 120; y < 904; y += 46) g.fillRect(62, y, 4, 24);
  for (const end of [0, 1]) {
    const y0 = end ? 1024 - 40 : 8;
    for (let x = 12; x < 116; x += 13) g.fillRect(x, y0, 8, 32);
  }
  g.font = 'bold 54px sans-serif';
  g.textAlign = 'center';
  const num = Math.round(strip.headingDeg / 10) % 36 || 36;
  const opp = ((num + 17) % 36) + 1;
  g.save();
  g.translate(64, 1024 - 70);
  g.fillText(String(num).padStart(2, '0'), 0, 0);
  g.restore();
  g.save();
  g.translate(64, 70);
  g.rotate(Math.PI);
  g.fillText(String(opp).padStart(2, '0'), 0, 0);
  g.restore();
  const tex = new THREE.CanvasTexture(cvs);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

export function buildAirstrip(terrain, wind) {
  const strip = terrain.strip;
  const group = new THREE.Group();
  if (!strip) return group;
  const h = (strip.headingDeg * Math.PI) / 180;
  const runway = new THREE.Mesh(
    new THREE.PlaneGeometry(strip.width, strip.length),
    new THREE.MeshLambertMaterial({ map: runwayTexture(strip), emissive: 0x1c1e22 }),
  );
  runway.rotation.x = -Math.PI / 2;
  const holder = new THREE.Group();
  holder.add(runway);
  holder.position.set(strip.x, terrain.stripLevel + 0.4, strip.z);
  holder.rotation.y = -h;
  group.add(holder);

  // edge, approach and PAPI lights: fixed-size glowing points, so the strip reads from 3 km out
  const dot = document.createElement('canvas');
  dot.width = dot.height = 32;
  const dg = dot.getContext('2d');
  const grad = dg.createRadialGradient(16, 16, 0, 16, 16, 16);
  grad.addColorStop(0, 'rgba(255,255,255,1)');
  grad.addColorStop(0.35, 'rgba(255,255,255,0.85)');
  grad.addColorStop(1, 'rgba(255,255,255,0)');
  dg.fillStyle = grad;
  dg.fillRect(0, 0, 32, 32);
  const dotTex = new THREE.CanvasTexture(dot);
  function lightSet(points, color, size) {
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(points.flat(), 3));
    const mat = new THREE.PointsMaterial({ color, size, sizeAttenuation: false, map: dotTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false });
    return new THREE.Points(geo, mat);
  }
  const edge = [];
  for (let s = -strip.length / 2; s <= strip.length / 2; s += 60) {
    for (const side of [-1, 1]) edge.push([side * (strip.width / 2 + 3), 0.8, s]);
  }
  const appr = [];
  for (let s = 1; s <= 8; s++) {
    for (let k = -2; k <= 2; k++) appr.push([k * 5, 1.2, strip.length / 2 + s * 34]);
  }
  const papiWhite = [], papiRed = [];
  for (let i = 0; i < 4; i++) (i < 2 ? papiWhite : papiRed).push([-strip.width / 2 - 14 - i * 9, 1, strip.length / 2 - 120]);
  holder.add(lightSet(edge, 0xfff1b0, 5));
  holder.add(lightSet(appr, 0xffd23a, 6));
  holder.add(lightSet(papiWhite, 0xffffff, 6));
  holder.add(lightSet(papiRed, 0xff3a2a, 6));

  // hangar, bowser and windsock beside the strip
  const hangar = new THREE.Mesh(new THREE.BoxGeometry(46, 16, 34), new THREE.MeshLambertMaterial({ color: 0xb9b3a6 }));
  hangar.position.set(strip.width / 2 + 70, 8, -strip.length / 2 + 140);
  holder.add(hangar);
  const roof = new THREE.Mesh(new THREE.CylinderGeometry(17, 17, 46, 10, 1, false, 0, Math.PI), new THREE.MeshLambertMaterial({ color: 0x9a4a3a }));
  roof.rotation.z = Math.PI / 2;
  roof.rotation.y = Math.PI / 2;
  roof.position.set(strip.width / 2 + 70, 16, -strip.length / 2 + 140);
  holder.add(roof);
  const bowser = new THREE.Mesh(new THREE.BoxGeometry(5, 4, 12), new THREE.MeshLambertMaterial({ color: 0xd8442e }));
  bowser.position.set(strip.width / 2 + 34, 2, -strip.length / 2 + 200);
  holder.add(bowser);
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 10, 5), new THREE.MeshLambertMaterial({ color: 0xdddddd }));
  pole.position.set(-strip.width / 2 - 30, 5, -strip.length / 2 + 80);
  holder.add(pole);
  const sock = new THREE.Mesh(new THREE.ConeGeometry(1.6, 9, 8, 1, true), new THREE.MeshLambertMaterial({ color: 0xff6a1a, side: THREE.DoubleSide }));
  sock.position.set(-strip.width / 2 - 30, 9.5, -strip.length / 2 + 80);
  sock.rotation.z = Math.PI / 2;
  const sockHolder = new THREE.Group();
  sockHolder.position.copy(sock.position);
  sock.position.set(4.5, 0, 0);
  sockHolder.add(sock);
  holder.add(sockHolder);
  const windToDeg = wind.fromDeg + 180;
  sockHolder.rotation.y = -((windToDeg - strip.headingDeg) * Math.PI) / 180 + Math.PI / 2;
  return group;
}
