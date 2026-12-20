// Sortie 6 · THE MORRAN'S EYE — the whole fleet is out and the Morran is on the Skerries in
// earnest: four boats, three dark lights, gusts to 52 knots and the front moving fast. You
// cannot light everything. Choose which lights and which boats, and get down before it shuts Caird.

export default {
  id: 's6',
  number: 6,
  name: "THE MORRAN'S EYE",
  brief: 'Four boats, three dark lights, and the Morran on top of you',
  goalKind: 'last-stand',
  palette: 'nightGale',
  clock: '20:15',
  seed: 6606,
  terrain: { seed: 131 },
  wind: { fromDeg: 290, speedKt: 32, gustKt: 14, shifts: [{ at: 200, fromDeg: 300, speedKt: 38 }] },
  gale: { towardDeg: 110, speedMpm: 820, startOffset: -11500, gustKt: 52 },
  islands: [
    { name: 'CAIRD', x: 2900, z: 2300, rx: 1900, rz: 1500, h: 130, cliff: 10 },
    { name: 'KNAP', x: -4000, z: -2600, r: 280, h: 40, cliff: 20 },
    { name: 'VARRA', x: -3000, z: -1500, r: 210, h: 26, cliff: 14 },
    { name: 'ELDERWICK', x: -500, z: -1300, r: 250, h: 34, cliff: 16 },
    { name: 'HOLM OF SKAILL', x: -3600, z: 400, r: 520, h: 70, cliff: 22 },
    { name: 'NORTH HOLM', x: 900, z: -2600, r: 600, h: 90, cliff: 24 },
  ],
  airstrip: { name: 'CAIRD STRIP', x: 3150, z: 2650, headingDeg: 250, length: 1000, width: 30 },
  town: { name: 'CAIRD HARBOUR', x: 2050, z: 1650, radius: 280, houses: 30 },
  pier: { x: 1650, z: 1300, headingDeg: 315, length: 160 },
  lights: [
    { id: 'knap', name: 'KNAP LIGHT', x: -4000, z: -2600, lit: false, covers: [0], periodSec: 10, lee: { headingDeg: 290, offset: 330 } },
    { id: 'varra', name: 'VARRA LIGHT', x: -3000, z: -1500, lit: false, covers: [1, 2], periodSec: 12, lee: { headingDeg: 290, offset: 330 } },
    { id: 'elderwick', name: 'ELDERWICK LIGHT', x: -500, z: -1300, lit: false, covers: [3, 4], periodSec: 15, lee: { headingDeg: 290, offset: 330 } },
  ],
  channel: {
    name: 'SORROW SOUND',
    path: [
      { x: -4500, z: -3700 },
      { x: -3300, z: -2700, mark: 'MARK 1' },
      { x: -2300, z: -1900, mark: 'MARK 2' },
      { x: -1300, z: -1100, mark: 'MARK 3' },
      { x: -300, z: -300, mark: 'MARK 4' },
      { x: 700, z: 500, mark: 'MARK 5' },
      { x: 1500, z: 1200 },
    ],
    reefs: 90,
  },
  boats: [
    { name: 'ISLA DEAN', startAt: -120, hull: 0x2f5f8a },
    { name: 'MARY HOLT', startAt: 0, hull: 0x8a2f2f },
    { name: 'KITTIWAKE', startAt: 110, hull: 0x2f6a4a },
    { name: 'GUILLEMOT', startAt: 220, hull: 0x6a4a8a },
  ],
  goals: [
    { id: 'boat1', text: 'Bring the Isla Dean home', points: 400 },
    { id: 'boat2', text: 'Bring the Mary Holt home', points: 400 },
    { id: 'boat3', text: 'Bring the Kittiwake home', points: 400 },
    { id: 'boat4', text: 'Bring the Guillemot home', points: 400 },
    { id: 'varra', text: 'Relight Varra Light', points: 500 },
    { id: 'land', text: 'Land Caird before the Morran', points: 300 },
  ],
  parSeconds: 900,
  start: { x: 700, z: 1000, altAgl: 220, headingDeg: 300, speedKt: 125, fuel: 0.85 },
};
