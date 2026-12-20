// Everything the HUD shows, gathered from the live session in one place: the panels only draw
// what this returns, so every number on screen comes from the simulation.
import { C } from './hudTheme.js';
import { feet, fpm, formatClock, formatDistance } from '../core/units.js';
import { bearingTo, dist2d } from '../core/mathUtil.js';
import { AIRFRAME } from '../flight/aircraftState.js';
import { totalMassKg, stallSpeedKt } from '../flight/weightAndBalance.js';
import { bingoKg, burnKgPerMin, RESERVE_KG } from '../systems/fuelPlanner.js';
import { decisionOptions, leeLane } from '../systems/pushOrDivert.js';
import { SURFACES, SURFACE_LABEL, consequence } from '../systems/damageModel.js';
import { goalCount } from '../systems/missionGoals.js';
import { LAMP } from '../beam/keeperLamp.js';
import { BOAT_SPEED_LIT, BOAT_SPEED_DARK } from '../fleet/boatPilotage.js';
import { SORTIES } from '../sorties/sortieRegistry.js';
import { campaignScope } from '../sorties/campaignScope.js';
import { DEG } from '../core/mathUtil.js';

const shortName = (name) => name.split(' ').map((w) => w[0]).join('');

export function buildHudModel(session) {
  const ac = session.aircraft;
  const def = session.def;
  const coast = session.world.coast;
  const mass = totalMassKg(ac);
  const stallKt = stallSpeedKt(mass, ac.flaps);
  const aglFt = feet(ac.y - coast.surfaceAt(ac.x, ac.z));
  const strip = def.airstrip;
  const homeM = strip ? dist2d(ac.x, ac.z, strip.x, strip.z) : 3000;
  const bingo = bingoKg(homeM);
  const fuelPct = Math.round((ac.fuelKg / AIRFRAME.fuelCapacityKg) * 100);
  const gale = session.gale;
  const galeDist = strip ? Math.max(0, gale.distanceTo(strip.x, strip.z)) : 0;
  const galeEta = strip ? gale.etaTo(strip.x, strip.z) : 0;
  const g = goalCount(session.goals);
  const nextGoal = session.goals.find((x) => x.state === 'open');
  const lamp = session.lamp;
  const boats = session.fleet.boats;
  const nextMarkIndex = session.nextMark?.() ?? -1;
  const inBand = aglFt >= LAMP.bandFt[0] && aglFt <= LAMP.bandFt[1];
  const scope = campaignScope(SORTIES);
  const lampTarget = lamp.target;

  const markers = [];
  if (lampTarget) {
    markers.push({ kind: 'tag', x: lampTarget.x, y: 30, z: lampTarget.z, title: `${lampTarget.name} · IN THE LAMP ${Math.round(lamp.strength * 100)}%`, sub: `REEF ${Math.round(lampTarget.reefM)} M · ${lampTarget.lit ? `RUNNING ${BOAT_SPEED_LIT} M/S` : 'DARK · SETTING'}`, color: '#ffe9a0' });
  }
  const mk = session.world.marks.marks[nextMarkIndex];
  if (mk) markers.push({ kind: 'tag', x: mk.x, y: 26, z: mk.z, title: `${mk.name} · ${formatDistance(dist2d(ac.x, ac.z, mk.x, mk.z))}`, sub: 'LIGHT THE GATE FOR THE BOAT', color: C.amber });
  for (const l of session.lights) {
    if (!l.lit && l.lee) {
      const lane = leeLane(l);
      markers.push({ kind: 'tag', x: l.x, y: l.top + 14, z: l.z, title: `${l.name} · DARK`, sub: `LAND ${String(l.lee.headingDeg).padStart(3, '0')}° IN ITS LEE · ${formatDistance(dist2d(ac.x, ac.z, lane.touchdown.x, lane.touchdown.z))}`, color: '#c8ccd8' });
    } else if (l.lit) markers.push({ kind: 'label', x: l.x, y: l.top + 24, z: l.z, title: l.name, color: '#ffe9a0' });
  }
  if (strip) {
    const rwy = `${strip.name} RWY ${String(Math.round(strip.headingDeg / 10)).padStart(2, '0')}`;
    if (ac.gearDown && !ac.onGround) {
      // on approach: distance to the threshold, the glide path angle, and the crosswind
      const a = strip.headingDeg * DEG;
      const tx = strip.x - Math.sin(a) * (strip.length / 2);
      const tz = strip.z + Math.cos(a) * (strip.length / 2);
      const toThr = dist2d(ac.x, ac.z, tx, tz);
      const pathDeg = Math.atan2(ac.y - coast.stripLevel, Math.max(1, toThr)) / DEG;
      const slope = pathDeg > 3.8 ? 'HIGH ON THE SLOPE' : pathDeg < 2.2 ? 'LOW ON THE SLOPE' : 'ON GLIDESLOPE';
      const xw = Math.round(Math.abs(Math.sin((session.wind.fromDeg - strip.headingDeg) * DEG)) * session.wind.speedKt);
      markers.unshift({ kind: 'tag', x: tx, y: coast.stripLevel + 6, z: tz, title: `${rwy} · ${formatDistance(toThr)}`, sub: `${slope} ${pathDeg.toFixed(1)}° · XWIND ${xw} KT`, color: pathDeg > 3.8 || pathDeg < 2.2 ? C.amber : '#7fe0a0' });
    } else markers.push({ kind: 'label', x: strip.x, y: coast.stripLevel + 40, z: strip.z, title: rwy, color: C.text });
  }
  for (const b of boats) if (b.state === 'running' && b !== lampTarget) markers.push({ kind: 'label', x: b.x, y: 24, z: b.z, title: `${b.name}${b.lit ? '' : ' · DARK'}`, color: b.lit ? C.text : '#ffb08a', size: 15 });

  const ux = Math.sin(gale.towardDeg * DEG);
  const uz = -Math.cos(gale.towardDeg * DEG);
  const p0 = gale.lineNear(0, 0);
  const chartLine = { ax: p0.x - uz * 9000, az: p0.z + ux * 9000, bx: p0.x + uz * 9000, bz: p0.z - ux * 9000 };
  chartLine.cx = chartLine.ax - ux * 9000;
  chartLine.cz = chartLine.az - uz * 9000;
  chartLine.dx = chartLine.bx - ux * 9000;
  chartLine.dz = chartLine.bz - uz * 9000;

  return {
    x: ac.x,
    z: ac.z,
    sortieNumber: def.number,
    sortieTotal: SORTIES.length,
    sortieName: def.name,
    scopeStrip: scope.strip,
    speedKt: ac.speedKt,
    stallKt,
    touchdownKt: AIRFRAME.waterTouchdownKt,
    speedNote: lampTarget ? (ac.speedKt < stallKt * 1.25 ? 'SLOW — STALL CLOSE' : 'ORBIT AT 95–110 KT') : `STALL ${Math.round(stallKt)} AT ${(mass / 1000).toFixed(1)} T`,
    speedNoteColor: lampTarget ? (ac.speedKt < stallKt * 1.25 ? C.red : C.teal) : C.dim,
    aglFt,
    throttle: ac.throttle,
    altFt: feet(ac.y),
    lampBandFt: LAMP.bandFt,
    altNote: ac.onWater ? 'ON THE WATER' : ac.onGround ? 'ON THE STRIP' : lamp.on ? (inBand ? 'IN LAMP BAND' : aglFt > LAMP.bandFt[1] ? 'HIGH · BEAM DIM' : 'LOW · MIND SWELL') : `VS ${fpm(ac.vsMs) >= 0 ? '+' : ''}${Math.round(fpm(ac.vsMs) / 10) * 10}`,
    altNoteColor: lamp.on ? (inBand ? '#ffe9a0' : C.red) : C.dim,
    vsFpm: fpm(ac.vsMs),
    headingDeg: ac.headingDeg,
    pitchDeg: ac.pitchDeg,
    bankDeg: ac.bankDeg,
    bugDeg: lampTarget ? bearingTo(ac.x, ac.z, lampTarget.x, lampTarget.z) : mk ? bearingTo(ac.x, ac.z, mk.x, mk.z) : ac.headingDeg,
    windFromDeg: session.wind.fromDeg,
    windKt: session.wind.speedKt,
    fuelKg: ac.fuelKg,
    fuelPct,
    bingoPct: Math.round((bingo / AIRFRAME.fuelCapacityKg) * 100),
    reservePct: Math.round((RESERVE_KG / AIRFRAME.fuelCapacityKg) * 100),
    minutesToReserve: Math.max(0, Math.round((ac.fuelKg - RESERVE_KG) / burnKgPerMin(mass, ac.throttle))),
    gale: { dist: galeDist, eta: galeEta, speedKmh: Math.round((gale.speedMpm * 60) / 1000), gustKt: gale.gustKt, severity: session.galeSeverity ?? 0, chartLine },
    lamp: {
      strength: lampTarget ? lamp.strength : 0,
      threshold: LAMP.litThreshold,
      lit: !!lampTarget && lamp.strength >= LAMP.litThreshold,
      label: !lamp.on ? 'OFF' : lampTarget ? `${lampTarget.name.split(' ')[0]} · ${Math.round(lamp.aim.slant)} M` : 'NO LOCK',
    },
    boats: boats.map((b) => ({ x: b.x, z: b.z, state: b.state, lit: b.lit, short: shortName(b.name) })),
    boatsHome: boats.filter((b) => b.state === 'home').length,
    boatsTotal: boats.length,
    lights: session.lights.map((l) => ({ x: l.x, z: l.z, lit: l.lit, sweepDeg: l.sweepDeg, short: l.name.replace(' LIGHT', '') })),
    lightsLit: session.lights.filter((l) => l.lit).length,
    lightsTotal: session.lights.length,
    marks: session.world.marks.marks.map((m) => ({ x: m.x, z: m.z, next: m.index === nextMarkIndex })),
    goals: session.goals.map((x) => ({ ...x, next: x === nextGoal })),
    goalsDone: g.done,
    par: formatClock(def.parSeconds),
    elapsed: formatClock(session.time),
    score: session.score,
    disciplineLabel: session.discipline.label,
    multiplier: session.discipline.multiplier,
    decision: decisionOptions(session),
    damage: session.damage,
    damageRows: SURFACES.map((s) => ({ label: SURFACE_LABEL[s], pct: Math.round(session.damage[s] * 100), effect: consequence(session.damage, s) })),
    // the call on the air, or the last one heard (shown dimmed) so the crew never vanish
    radio: session.radio.current ?? (session.radio.log.length ? { ...session.radio.log.at(-1), stale: true } : null),
    markers,
    annunciators: {
      lampLock: !!lampTarget,
      gear: ac.gearDown,
      flaps: ac.flaps > 0,
      stall: !ac.onWater && !ac.onGround && ac.speedKt < stallKt * 1.08,
      bingo: ac.fuelKg <= bingo,
      engHot: session.damage.leftEngine < 0.85 || session.damage.rightEngine < 0.85,
    },
    info: {
      rule: lampTarget ? `hold ${LAMP.bandFt[0]}–${LAMP.bandFt[1]} ft, lamp ≤ ${LAMP.fullRangeM} m` : `get the lamp on a boat: orbit low and close`,
      threat: strip ? `Morran → Caird ${formatClock(galeEta)}` : 'Morran',
      last: session.lastEvent || 'Wheels up from Caird',
    },
    camera: session.cameraMode,
  };
}
