// Sortie 3 · VARRA BLACKOUT — night, and the Morran's first squalls have put out both Varra and
// Elderwick. Two boats are feeling their way up the Sound in black rain. Relight both if you can;
// every minute you spend on a rock is a minute a boat spends setting toward the reef.

export default {
  id: 's3',
  number: 3,
  name: 'VARRA BLACKOUT',
  brief: 'Two lights out and two boats in the Sound at night',
  goalKind: 'double-relight',
  palette: 'nightGale',
  clock: '22:40',
  seed: 3303,
  terrain: { seed: 59 },
  wind: { fromDeg: 300, speedKt: 28, gustKt: 11, shifts: [{ at: 240, fromDeg: 310, speedKt: 34 }] },
  gale: { towardDeg: 120, speedMpm: 640, startOffset: -10500, gustKt: 48 },
  islands: [
    { name: 'CAIRD', x: 2900, z: 2300, rx: 1900, rz: 1500, h: 130, cliff: 10 },
    { name: 'VARRA', x: -2700, z: -900, r: 220, h: 28, cliff: 14 },
    { name: 'ELDERWICK', x: -200, z: -1500, r: 260, h: 34, cliff: 16 },
    { name: 'NORTH HOLM', x: 1500, z: -2900, r: 600, h: 90, cliff: 24 },
    { name: 'GRIMSKERRY', x: -1400, z: 600, r: 380, h: 50, cliff: 18 },
  ],
  airstrip: { name: 'CAIRD STRIP', x: 3150, z: 2650, headingDeg: 250, length: 1000, width: 30 },
  town: { name: 'CAIRD HARBOUR', x: 2050, z: 1650, radius: 280, houses: 30 },
  pier: { x: 1650, z: 1300, headingDeg: 315, length: 160 },
  lights: [
    { id: 'varra', name: 'VARRA LIGHT', x: -2700, z: -900, lit: false, covers: [0, 1], periodSec: 12, lee: { headingDeg: 300, offset: 330 } },
    { id: 'elderwick', name: 'ELDERWICK LIGHT', x: -200, z: -1500, lit: false, covers: [2, 3], periodSec: 15, lee: { headingDeg: 300, offset: 330 } },
  ],
  channel: {
    name: 'SORROW SOUND',
    path: [
      { x: -4300, z: -2400 },
      { x: -3000, z: -1700, mark: 'MARK 1' },
      { x: -1700, z: -1000, mark: 'MARK 2' },
      { x: -500, z: -100, mark: 'MARK 3' },
      { x: 700, z: 700, mark: 'MARK 4' },
      { x: 1500, z: 1200 },
    ],
    reefs: 80,
  },
  boats: [
    { name: 'MARY HOLT', startAt: -60, hull: 0x8a2f2f },
    { name: 'KITTIWAKE', startAt: 120, hull: 0x2f6a4a },
  ],
  goals: [
    { id: 'varra', text: 'Relight Varra Light', points: 500 },
    { id: 'elderwick', text: 'Relight Elderwick Light', points: 500 },
    { id: 'boat1', text: 'Bring the Mary Holt home', points: 400 },
    { id: 'boat2', text: 'Bring the Kittiwake home', points: 400 },
    { id: 'clean', text: 'No boat touches the reef', points: 300 },
    { id: 'land', text: 'Land Caird before the Morran', points: 300 },
  ],
  parSeconds: 780,
  start: { x: 900, z: 900, altAgl: 220, headingDeg: 290, speedKt: 125, fuel: 0.8 },
};
