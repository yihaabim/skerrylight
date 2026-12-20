// Sortie 1 · KNAP FIRST LIGHT — a calm evening before the season turns. Knap Light has failed
// at the mouth of the Sound with one boat still out. Land in Knap's lee, put the crew on the
// rock, relight it, and see the Isla Dean in. The Morran is only a smudge in the west tonight.

export default {
  id: 's1',
  number: 1,
  name: 'KNAP FIRST LIGHT',
  brief: 'Relight Knap and see the Isla Dean in before dark',
  goalKind: 'relight',
  palette: 'calmEvening',
  clock: '18:05',
  seed: 1101,
  terrain: { seed: 17 },
  wind: { fromDeg: 270, speedKt: 10, gustKt: 3, shifts: [] },
  gale: { towardDeg: 90, speedMpm: 300, startOffset: -16000, gustKt: 24 },
  islands: [
    { name: 'CAIRD', x: 2900, z: 2300, rx: 1900, rz: 1500, h: 130, cliff: 10 },
    { name: 'KNAP', x: -2300, z: -2100, r: 300, h: 40, cliff: 20 },
    { name: 'NORTH HOLM', x: 700, z: -2500, r: 650, h: 95, cliff: 24 },
    { name: 'HOLM OF SKAILL', x: -3300, z: 800, r: 480, h: 60, cliff: 20 },
  ],
  airstrip: { name: 'CAIRD STRIP', x: 3150, z: 2650, headingDeg: 250, length: 1000, width: 30 },
  town: { name: 'CAIRD HARBOUR', x: 2050, z: 1650, radius: 280, houses: 30 },
  pier: { x: 1650, z: 1300, headingDeg: 315, length: 160 },
  lights: [
    { id: 'knap', name: 'KNAP LIGHT', x: -2300, z: -2100, lit: false, covers: [0, 1, 2], periodSec: 10, lee: { headingDeg: 270, offset: 340 } },
  ],
  channel: {
    name: 'SORROW SOUND',
    path: [
      { x: -3600, z: -3300 },
      { x: -2000, z: -1500, mark: 'MARK 1' },
      { x: -600, z: -300, mark: 'MARK 2' },
      { x: 700, z: 600, mark: 'MARK 3' },
      { x: 1500, z: 1200 },
    ],
    reefs: 40,
  },
  boats: [{ name: 'ISLA DEAN', startAt: 60, hull: 0x2f5f8a }],
  goals: [
    { id: 'knap', text: 'Relight Knap Light', points: 500 },
    { id: 'boat1', text: 'Bring the Isla Dean home', points: 400 },
    { id: 'clean', text: 'No boat touches the reef', points: 300 },
    { id: 'land', text: 'Land Caird RWY 25', points: 300 },
  ],
  parSeconds: 540,
  start: { x: 1400, z: 1700, altAgl: 200, headingDeg: 300, speedKt: 115, fuel: 0.7 },
};
