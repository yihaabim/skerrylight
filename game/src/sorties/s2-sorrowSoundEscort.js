// Sortie 2 · SORROW SOUND — three herring boats are running for Caird Harbour through the reef
// channel with every light on the Sound dark but Knap. THE MORRAN is coming in behind them.
// Hold the keeper's lamp on each boat mark to mark, or break off to land at Varra rock and
// relight it so its beam covers the middle of the Sound for every boat after.

export default {
  id: 's2',
  number: 2,
  name: 'SORROW SOUND',
  brief: 'Bring three boats through the Sorrow Sound before the Morran closes it',
  goalKind: 'escort',
  palette: 'galeDusk',
  clock: '16:40',
  seed: 2207,
  terrain: { seed: 41 },
  wind: { fromDeg: 285, speedKt: 24, gustKt: 9, shifts: [{ at: 330, fromDeg: 295, speedKt: 31 }] },
  gale: { towardDeg: 105, speedMpm: 700, startOffset: -11000, gustKt: 42 },
  islands: [
    { name: 'CAIRD', x: 2900, z: 2300, rx: 1900, rz: 1500, h: 130, cliff: 10 },
    { name: 'VARRA', x: -3250, z: -1800, r: 210, h: 26, cliff: 14 },
    { name: 'KNAP', x: -4150, z: -2650, r: 280, h: 40, cliff: 20 },
    { name: 'ELDERWICK', x: -400, z: -1250, r: 250, h: 34, cliff: 16 },
    { name: 'HOLM OF SKAILL', x: -3600, z: 300, r: 520, h: 70, cliff: 22 },
    { name: 'NORTH HOLM', x: 900, z: -2600, r: 600, h: 90, cliff: 24 },
  ],
  airstrip: { name: 'CAIRD STRIP', x: 3150, z: 2650, headingDeg: 250, length: 1000, width: 30 },
  town: { name: 'CAIRD HARBOUR', x: 2050, z: 1650, radius: 280, houses: 30 },
  pier: { x: 1650, z: 1300, headingDeg: 315, length: 160 },
  lights: [
    { id: 'knap', name: 'KNAP LIGHT', x: -4150, z: -2650, lit: true, covers: [0], periodSec: 10, sweepDeg: 212 },
    { id: 'varra', name: 'VARRA LIGHT', x: -3250, z: -1800, lit: false, covers: [1, 2], periodSec: 12, lee: { headingDeg: 285, offset: 330 } },
    { id: 'elderwick', name: 'ELDERWICK LIGHT', x: -400, z: -1250, lit: false, covers: [3, 4], periodSec: 15, lee: { headingDeg: 285, offset: 330 } },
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
    reefs: 70,
  },
  boats: [
    { name: 'ISLA DEAN', skipper: 'coxswain', startAt: -170, hull: 0x2f5f8a },
    { name: 'MARY HOLT', startAt: 40, hull: 0x8a2f2f },
    { name: 'KITTIWAKE', startAt: 190, hull: 0x2f6a4a },
  ],
  goals: [
    { id: 'boat1', text: 'Bring the Isla Dean home', points: 400 },
    { id: 'boat2', text: 'Bring the Mary Holt home', points: 400 },
    { id: 'boat3', text: 'Bring the Kittiwake home', points: 400 },
    { id: 'varra', text: 'Relight Varra Light', points: 500 },
    { id: 'clean', text: 'No boat touches the reef', points: 300 },
    { id: 'land', text: 'Land Caird RWY 25 before the Morran', points: 300 },
  ],
  parSeconds: 720,
  start: { x: 600, z: 900, altAgl: 180, headingDeg: 300, speedKt: 120, fuel: 0.62 },
};
