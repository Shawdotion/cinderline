/* Alive aboard 7.37.22: the men aboard look about as their stations and the battle ask (crew-look.ts, the pilots' look),
   check their rifles by hand (hands.js's act 'check', able in their seats), carry them on the spring of their arms
   (aboard.ts), and bow under a roof too low for them. Shape and direction, headless, a cleared field.
   node tests/test-alive-73722.cjs [tree] */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const path = require('node:path'), fs = require('node:fs');
const TREE = path.resolve(process.argv[2] || GAME);
for (const [, f] of fs.readFileSync(path.join(TREE, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require(path.join(TREE, f)); }
const S = CinderSim.Simulation, AB = S.aboardModel, CL = S.crewLookModel, CM = S.crewMenModel, dt = 1 / 30;
let pass = 0, fail = 0;
const check = (ok, what, detail) => { console.log((ok ? 'PASS ' : 'FAIL ') + what + (detail ? ' (' + detail + ')' : '')); ok ? pass++ : fail++; };
function field(rough) {
  S.settings = { squads: 2, mapSize: 600, mode: 'economy' };
  const s = new S(741);
  s.objects = []; s.buildings = []; s.zones = []; s.relief = []; s._reliefIdx = null; s.rebuildSpatial();
  for (const u of s.units) { u.alive = false; u.dead = true; u.editorRemoved = true; }
  s.vehicles = []; s.transports = []; s.biome = S.biomes.summer;
  if (rough) { s.roads = []; s.heightAt = (x, y) => 0.18 * Math.sin(x / 2.3) * Math.sin(y / 1.9) + 0.12 * Math.sin(x / 5.1 + 1); }
  else s.roads = [{ points: [[-100, 300], [700, 300]], width: 800, surface: 'asphalt' }];
  s._roadIx = null; if (S.chassisGround) S.chassisGround.forget(s);
  return s;
}
const run = (s, t, each) => { for (let i = 0, k = Math.round(t / dt); i < k; i++) { s.step(dt); if (each) each(); } };
function put(s, key, x) {
  const v = s.makeVehicle(0, key, { x, y: 300, angle: 0 }, key + x); v.path = []; s.ensureVehicle(v); s.ensureOccupants?.(v); s.ensureMounts?.(v);
  v.handDriven = true; v.hand = { throttle: 0, steer: 0, brake: 0, handbrake: 1 };
  return v;
}

/* 1. where they look: each man several looks in 20 s, the most of them his station's own; a hit on the hull and every
      man's next look is toward it */
{
  const s = field(false), tk = put(s, 'tank', 60), lo = put(s, 'lorry', 100);
  const tally = new Map(), hitSeen = new Set();
  run(s, 20, () => {
    if (Math.abs(s.time - 15) < dt / 2) tk.lastHit = { time: s.time, kind: 'AP', face: 'front', location: 'hull' };
    for (const v of [tk, lo]) for (const c of v.crew) {
      const L = CL.lookAt(v, c, s.time); if (!L) continue;
      const k = v.id + ':' + (c.station || c.seat), r = tally.get(k) || { n: 0, w: {} };
      r.n = L.n; r.w[L.what] = (r.w[L.what] || 0) + 1; tally.set(k, r);
      if (v === tk && s.time > 15 && s.time < 15.3 && L.what === 'where the hit came from') hitSeen.add(c.station);
    }
  });
  const top = (k) => { const r = tally.get(k); return r ? Object.entries(r.w).sort((a, b) => b[1] - a[1])[0][0] : null; };
  const looks = [...tally.values()].map((r) => r.n), pas = lo.crew.filter((c) => c.passenger).map((c) => top(lo.id + ':' + (c.station || c.seat)));
  check(Math.min(...looks) >= 6 && top(tk.id + ':Driver') === 'the way ahead' && top(tk.id + ':Gunner') === 'along his gun' &&
    pas.every((w) => /across|back|man on his|floor|ahead|watch|sky|weapon|ground/.test(w)) && hitSeen.size === tk.crew.length,
    'Every man aboard looks about by his station, and all turn to a hit on the hull',
    `${Math.min(...looks)}-${Math.max(...looks)} looks in 20 s; driver ${top(tk.id + ':Driver')}, gunner ${top(tk.id + ':Gunner')}; ${hitSeen.size} of ${tk.crew.length} to the hit`);
}
/* 2. riders check their rifles by hand: in their seats, timed by their bodies (the five steps), eyes on the rifle */
{
  const s = field(false), lo = put(s, 'lorry', 100);
  const c0 = CM.stats.checks, acts = [];
  let eyes = 0, n = 0;
  run(s, 75, () => {
    for (const c of lo.crew) {
      if (!c.passenger) continue;
      const u = s.unitById(c.unitId);
      if (!u || !u.hands || u.hands.act !== 'check') continue;
      if (!acts.includes(u.hands)) acts.push(u.hands);
      n++; const L = CL.lookAt(lo, c, s.time); if (L && L.what === 'his rifle') eyes++;
    }
  });
  const T = acts.map((h) => h.T1 - h.T0), phs = acts[0] ? acts[0].steps.map((x) => x.ph).join(' ') : '';
  check(CM.stats.checks - c0 >= 8 && acts.length >= 8 && Math.min(...T) > 1 && Math.max(...T) < 5 && phs === 'in press close mag out' && eyes / n > 0.9,
    'Riders check their rifles in their seats, a step at a time as their hands allow, their eyes on them',
    `${acts.length} checks in 75 s, ${Math.min(...T).toFixed(1)}-${Math.max(...T).toFixed(1)} s each (${phs}); eyes on the rifle ${(100 * eyes / n).toFixed(0)}%`);
}
/* 3. the rifle on his arms: still, it rests where he holds it; over bumpy ground it moves on them, by centimetres */
{
  const still = field(false), a = put(still, 'lorry', 100);
  run(still, 6);
  const at = (v) => Math.max(...v.crew.filter((c) => c.passenger && c.ride).map((c) => Math.hypot(c.ride.wf, c.ride.wr, c.ride.wu)));
  const s0 = at(a);
  const s = field(true), b = put(s, 'lorry', 60);
  b.hand = { throttle: .55, steer: 0, brake: 0, handbrake: 0 };
  let most = 0;
  run(s, 10, () => { b.hand = { throttle: .55, steer: 0, brake: 0, handbrake: 0 }; if (s.time > 3) most = Math.max(most, at(b)); });
  check(s0 < 0.003 && most > 0.01 && most <= AB.held.max + 1e-9,
    'A rider\'s rifle rests still where he holds it, and over bumpy ground it moves on his arms',
    `still ${(s0 * 1000).toFixed(1)} mm; at ${(b.chd && b.chd.kmh || 0).toFixed(0)} km/h over bumps up to ${(most * 100).toFixed(1)} cm`);
}
/* 4. under a roof too low he bows: a tilt 1.32 m over a bench's bed bows a man by about 36 degrees, the 3-tonner's not at
      all, and the ride holds him bowed */
{
  const low = AB.stoopUnder(2.6, 1.225, 1.81, 1.055), hi = AB.stoopUnder(2.9, 1.225, 1.81, 1.055);
  const s = field(false), lo = put(s, 'lorry', 100);
  run(s, 1);
  const c = lo.crew.find((x) => x.passenger);
  check(low > 30 * Math.PI / 180 && low < 45 * Math.PI / 180 && hi === 0 && c && c.ride && Math.abs(c.ride.th - AB.lean.sit) < 5 * Math.PI / 180,
    'Under a roof too low a man on a bench bows until he fits; under the 3-tonner\'s he sits up',
    `a tilt at 2.6 m: ${(low * 57.3).toFixed(0)} deg; at 2.9 m: ${(hi * 57.3).toFixed(0)}; a 3-tonner's man leans ${(c.ride.th * 57.3).toFixed(1)} deg`);
}
console.log(`${pass} passed, ${fail} failed`);
if (fail) process.exit(1);
