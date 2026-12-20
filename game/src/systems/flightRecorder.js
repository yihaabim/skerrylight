// The flight recorder: one sample a second of height, speed, bank, fuel and lamp, kept for the
// debrief's trace and for the crash investigator's numbers.

export function createRecorder() {
  return { samples: [], last: -1 };
}

export function record(rec, session) {
  const t = Math.floor(session.time);
  if (t === rec.last) return;
  rec.last = t;
  const ac = session.aircraft;
  rec.samples.push({ t, y: ac.y, kt: ac.speedKt, bank: ac.bankDeg, fuel: ac.fuelKg, lamp: session.lamp.target ? session.lamp.strength : 0 });
  if (rec.samples.length > 1800) rec.samples.shift();
}
