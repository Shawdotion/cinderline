/* The evacuation 7.87: a lost base got out of in its vehicles. Shape-and-direction checks: the base and its park as laid,
   seats in cars, vans and motorcycles that start empty, one battle from the call to its reckoning, and a rider pulling
   away on a tarmac road with his lead and without it. node tests/test-evac-787.cjs */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const path = require('path'), fs = require('fs');
for (const [, f] of fs.readFileSync(path.join(GAME, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require(path.join(GAME, f)); }
const S = CinderSim.Simulation;
/* (The base 7.92) THE BASE lays a camp now (camp.ts); these check the evacuation itself, from its own base, which is still the
   base where no ground will take a camp */
if (S.campModel) S.campModel.on = false;
let pass = 0, fail = 0;
const ok = (name, c, why) => { if (c) { pass++; console.log('PASS ' + name); } else { fail++; console.log('FAIL ' + name + (why ? ': ' + why : '')); } };
const base = (o) => Object.assign({ aiProfile: 'tactical', mode: 'skirmish', scenario: 'none', compactLayout: '', mapSize: 480, timeOfDay: 'day', weather: 'CLEAR', lighting: 'natural',
  environment: 'woodland', fires: 'off', drones: 0, factions: ['coalition', 'machines'], foundryYear: 'four', squadsBlue: 4, squadsRed: 12, armour: 'none',
  transport: 'none', fireSupport: 'none', sides: { 1: { transport: 'none' } } }, o);

/* 1. the base */
if (!process.env.ONLY || process.env.ONLY === '1') {
  S.settings = base({ evacuation: true });
  const s = new S(7), E = s.evac;
  const park = (E ? E.park : []).map((id) => s.vehicles.find((v) => v.id === id)).filter(Boolean);
  const made = park.filter((v) => /gravel|road/.test(s.groundKindAt(v.x, v.y))).length;
  const empty = park.every((v) => v.placeEmpty && !(v.occupants || []).some((o) => !o.dismounted));
  const kinds = new Set(park.map((v) => s.vehicleClass(v).key));
  ok('A base is laid with a park of lorries, a utility, cars, a van and motorcycles behind it, empty, on hard standing beside its road',
    !!E && park.length >= 8 && kinds.has('truck') && kinds.has('saloon') && kinds.has('van') && kinds.has('sportbike') && empty && made === park.length && E.phase === 'holding',
    JSON.stringify({ n: park.length, made, empty, kinds: [...kinds] }));
}

/* 2. seats */
if (!process.env.ONLY || process.env.ONLY === '2') {
  S.settings = base({});
  const s = new S(3), C = S.vehicleClasses;
  const car = s.makeVehicle(0, 'saloon', { x: 200, y: 150, angle: 0 }, 'T-car'), bike = s.makeVehicle(0, 'sportbike', { x: 210, y: 150, angle: 0 }, 'T-bike');
  ok('Cars, vans and motorcycles have seats (a saloon 4, a van 8, a pillion), empty until somebody gets in: a driver in traffic drives alone',
    C.saloon.seats === 4 && C.van.seats === 8 && C.sportbike.seats === 1 && C.trailbike.seats === 1 &&
    (car.occupants || []).length === 0 && s.freeSeats(car) === 4 && s.freeSeats(bike) === 1 && s.hitTable(car, 'left:hull').every((e) => !/^seat:/.test(e[0])));
}

/* 3. the call, the seats, the wheels, away and off, the reckoning: that each happens, not how many (a battle is its own) */
if (!process.env.ONLY || process.env.ONLY === '3') {
  S.settings = base({ evacuation: true, evacuateAt: 20 });
  const s = new S(7); s.setAutoplay(true);
  const E = s.evac;
  let sprint = 0, ran = 0, run = 0, maxAboard = 0;
  for (let i = 0; i < 30 * 480 && !s.result; i++) {
    s.step(1 / 30);
    if (E.phase !== 'going' || i % 15) continue;
    /* (a man going for his seat or his wheel: not one with a casualty on his shoulders, who keeps his place but walks, 7.88) */
    for (const [id, m] of E.men) { const u = s.unitById(id); if (!u || !u.alive || u.mounted || m.v == null || m.at || !(m.driver || u.mountTarget === m.v) || !(u.path && u.path.length) || u.posture !== 'stand') continue; run++; if (u.pace === 'sprint') sprint++; else if (u.pace === 'run') ran++; }
    maxAboard = Math.max(maxAboard, s.units.filter((u) => u.team === 0 && u.mounted && !u.dead && !u.withdrawnOff).length);
  }
  const M = S.evacModel.stats, why = s.endReason || '';
  ok('Called, the men run flat out for the seats and the wheels (a run, not a walk, when the law finds them tired): drivers take the wheels and the vehicles fill',
    E.calledAt != null && E.calledAt <= 21.5 && M.drivers >= 1 && maxAboard >= 1 && run > 0 && (sprint + ran) / run > 0.9,
    JSON.stringify({ called: E.calledAt, drivers: M.drivers, maxAboard, sprint, ran, run }));
  ok('Away by the road and off at the company\'s own edge with the men in them; the withdrawal waits for them and says how they got out',
    E.out.vehicles >= 1 && E.out.men >= 1 && s.decided && s.decided.withdrawal && /^We evacuated the base: \d+ of \d+ got out, \d+ in \d+ vehicles?( \(\d+ of them wounded, carried in\))? and \d+ on foot/.test(why),
    JSON.stringify({ out: E.out, why }));
}

/* 4. a rider pulling away on a tarmac road, off its crown: with his lead, and without it (7.86's crawl) */
function crawl(lead, U) {
  S.settings = base({ squadsRed: 1 });
  const s = new S(5); s.setAutoplay(true);
  for (const m of s.units) if (m.team === 1) { m.alive = false; m.editorRemoved = true; }
  s.resolveObjectives = function () { }; s.checkBreakOff = function () { };
  const was = S.bikeModel.slow.lead;
  S.bikeModel.slow.lead = lead;
  let best = null;
  for (const r of s.roads) for (let i = 0; i + 1 < r.points.length; i++) { const a = r.points[i], b = r.points[i + 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (!best || L > best.L) best = { a, b, L }; }
  const ux = (best.b[0] - best.a[0]) / best.L, uy = (best.b[1] - best.a[1]) / best.L;
  const v = s.makeVehicle(0, 'sportbike', { x: best.a[0] + ux * 5 - uy * 1.1, y: best.a[1] + uy * 5 + ux * 1.1, angle: Math.atan2(uy, ux) }, 'T-crawl');
  s.placeEmpty(v); v.evac = 'going';
  for (let i = 0; i < 15; i++) s.step(1 / 30);
  s.placeMount(s.units.find((m) => m.alive && m.team === 0), v, true); v.placeEmpty = false; v.parked = false;
  /* (a trained rider: skill 0.65 of untrained 0 to elite 1; untrained riders drop it more, as they should) */
  v.crew.find((c) => c.station === 'Driver' && !c.passenger).driving = 0.65;
  const pts = []; for (let d = 2; d < 120; d += 2) pts.push({ x: v.x + ux * d, y: v.y + uy * d });
  v.path = pts; v.playerOrderedUntil = 1e9; v.speedCap = U;
  let maxL = 0;
  for (let i = 0; i < 30 * 12 && !v.riderOff; i++) { s.step(1 / 30); if (v._ch) maxL = Math.max(maxL, Math.abs(S.bike.leanOf(v._ch))); }
  S.bikeModel.slow.lead = was;
  return { off: !!v.riderOff, lean: +(maxL * 57.3).toFixed(1) };
}
if (!process.env.ONLY || process.env.ONLY === '4') {
  const a = [crawl(0.15, 5), crawl(0.15, 7)], b = [crawl(0, 5), crawl(0, 7)];
  ok('Pulling away on a tarmac road he steers for where the lean will be when his bars have got there, and keeps it up through a crawl; acting on the lean as he felt it, he went over',
    a.every((r) => !r.off && r.lean < 15) && b.some((r) => r.off), JSON.stringify({ lead: a, none: b }));
}

console.log(pass + ' passed' + (fail ? ', ' + fail + ' FAILED' : ''));
process.exit(fail ? 1 : 0);
