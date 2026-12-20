// Sortie 5 · THE LONG REACH — the Kittiwake broke down off Skail Head and is limping home down
// the Long Reach, 9 km of open water with Skail Light dark at its far end. PETREL 4 is on its
// second sortie of the day with a third of its fuel. Every orbit is fuel; relight Skail and the
// lamp can go home early — if there is fuel to get there and back.

export default {
  id: 's5',
  number: 5,
  name: 'THE LONG REACH',
  brief: 'One slow boat, a long reach and a third of a tank',
  goalKind: 'fuel-run',
  palette: 'galeDusk',
  clock: '17:55',
  seed: 5505,
  terrain: { seed: 97 },
  wind: { fromDeg: 280, speedKt: 22, gustKt: 8, shifts: [{ at: 300, fromDeg: 290, speedKt: 28 }] },
  gale: { towardDeg: 100, speedMpm: 560, startOffset: -14000, gustKt: 44 },
  islands: [
    { name: 'CAIRD', x: 2900, z: 2300, rx: 1900, rz: 1500, h: 130, cliff: 10 },
    { name: 'SKAIL HEAD', x: -4300, z: -3500, r: 520, h: 85, cliff: 26 },
    { name: 'MID SKERRY', x: -1700, z: -1100, r: 200, h: 24, cliff: 12 },
    { name: 'NORTH HOLM', x: 1200, z: -2600, r: 560, h: 90, cliff: 24 },
  ],
  airstrip: { name: 'CAIRD STRIP', x: 3150, z: 2650, headingDeg: 250, length: 1000, width: 30 },
  town: { name: 'CAIRD HARBOUR', x: 2050, z: 1650, radius: 280, houses: 30 },
  pier: { x: 1650, z: 1300, headingDeg: 315, length: 160 },
  lights: [
    { id: 'skail', name: 'SKAIL LIGHT', x: -4150, z: -3300, lit: false, covers: [0, 1, 2], periodSec: 20, lee: { headingDeg: 280, offset: 360 } },
  ],
  channel: {
    name: 'THE LONG REACH',
    path: [
      { x: -3700, z: -3300 },
      { x: -2600, z: -2300, mark: 'MARK 1' },
      { x: -1400, z: -1500, mark: 'MARK 2' },
      { x: -200, z: -500, mark: 'MARK 3' },
      { x: 800, z: 500, mark: 'MARK 4' },
      { x: 1500, z: 1200 },
    ],
    reefs: 45,
  },
  boats: [{ name: 'KITTIWAKE', startAt: -20, hull: 0x2f6a4a }],
  goals: [
    { id: 'boat1', text: 'Bring the Kittiwake home', points: 400 },
    { id: 'skail', text: 'Relight Skail Light', points: 500 },
    { id: 'clean', text: 'No boat touches the reef', points: 300 },
    { id: 'land', text: 'Land Caird above the reserve', points: 300 },
  ],
  parSeconds: 900,
  start: { x: 1300, z: 1100, altAgl: 200, headingDeg: 300, speedKt: 125, fuel: 0.36 },
};
