// Sortie 4 · ELDERWICK NARROWS — grey morning, low cloud on the water. The Narrows run between
// two reefs barely 200 m apart and no light covers them at all. Three boats, one lamp: pure
// escort, mark to mark, choosing which boat gets the light while the others crawl.

export default {
  id: 's4',
  number: 4,
  name: 'ELDERWICK NARROWS',
  brief: 'Three boats through the unlit Narrows on the lamp alone',
  goalKind: 'pure-escort',
  palette: 'greyMorning',
  clock: '07:50',
  seed: 4404,
  terrain: { seed: 83 },
  wind: { fromDeg: 240, speedKt: 18, gustKt: 6, shifts: [{ at: 360, fromDeg: 255, speedKt: 23 }] },
  gale: { towardDeg: 60, speedMpm: 520, startOffset: -12000, gustKt: 38 },
  islands: [
    { name: 'CAIRD', x: 2900, z: 2300, rx: 1900, rz: 1500, h: 130, cliff: 10 },
    { name: 'ELDERWICK', x: -1200, z: -600, r: 520, h: 70, cliff: 22 },
    { name: 'SOUTH HOLM', x: -400, z: 1500, r: 560, h: 80, cliff: 22 },
    { name: 'NORTH HOLM', x: 900, z: -2600, r: 600, h: 90, cliff: 24 },
  ],
  airstrip: { name: 'CAIRD STRIP', x: 3150, z: 2650, headingDeg: 250, length: 1000, width: 30 },
  town: { name: 'CAIRD HARBOUR', x: 2050, z: 1650, radius: 280, houses: 30 },
  pier: { x: 1650, z: 1300, headingDeg: 315, length: 160 },
  lights: [{ id: 'elderwick', name: 'ELDERWICK LIGHT', x: -1200, z: -600, lit: true, covers: [], periodSec: 15 }],
  channel: {
    name: 'ELDERWICK NARROWS',
    path: [
      { x: -4200, z: 700 },
      { x: -3000, z: 500, mark: 'MARK 1' },
      { x: -1800, z: 450, mark: 'MARK 2' },
      { x: -600, z: 500, mark: 'MARK 3' },
      { x: 500, z: 750, mark: 'MARK 4' },
      { x: 1500, z: 1200 },
    ],
    reefs: 95,
  },
  boats: [
    { name: 'ISLA DEAN', startAt: -30, hull: 0x2f5f8a },
    { name: 'MARY HOLT', startAt: 90, hull: 0x8a2f2f },
    { name: 'KITTIWAKE', startAt: 210, hull: 0x2f6a4a },
  ],
  goals: [
    { id: 'boat1', text: 'Bring the Isla Dean home', points: 400 },
    { id: 'boat2', text: 'Bring the Mary Holt home', points: 400 },
    { id: 'boat3', text: 'Bring the Kittiwake home', points: 400 },
    { id: 'clean', text: 'No boat touches the reef', points: 300 },
    { id: 'land', text: 'Land Caird RWY 25', points: 300 },
  ],
  parSeconds: 840,
  start: { x: 300, z: 1300, altAgl: 200, headingDeg: 280, speedKt: 120, fuel: 0.72 },
};
