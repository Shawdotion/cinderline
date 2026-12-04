/* Through the gaps 7.290: the men see through the billows the smoke is drawn with. Shape and direction, a few seconds.
   - one model of the billows: the drawing's LOOK reads and writes the battle's MODEL (smoke-billows.js), and its
     look-ups are the battle's own
   - F averages one where the noise is read, between its texels, at every strength the billows take
   - their travel is kept whole: rolled on by the wind, the billows at a place change smoothly, with no jump where the old
     wrap was (36 m along the wind, 18 m up)
   - through a real screen the billows keep the line's mean depth and let more light through on average than the even
     mean (Jensen), so a man makes out the other side more surely through the gaps
   - a walk asked only whether its line is past some depth stops there, and no answer changes
   - a column too thin to matter is walked through its plain mean: the same depth with the billows on or off
   - a pair's line is walked once a step of the field, however many questions ask it
   node tests/test-gaps-7290.cjs */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const fs = require('fs'), path = require('path');
for (const [, f] of fs.readFileSync(path.join(GAME, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require('../game/' + f); }
const B = CinderSmokeBillows, F = CinderSmokeField, SM = CinderSmoke;
let fail = 0;
const ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fail++; };
const mean = (a) => a.reduce((x, y) => x + y, 0) / a.length;
const open = { groundAt: () => 0, roofedAt: () => false, solidsIn: () => [], solidity: () => 1 };
const flat = (fn) => { const keep = { sLo: B.MODEL.sLo, sHi: B.MODEL.sHi }; B.MODEL.sLo = B.MODEL.sHi = 0; try { return fn(); } finally { Object.assign(B.MODEL, keep); } };

/* ---- one model ---- */
{
  const LK = require(path.join(GAME, 'smoke-look.js')), was = B.MODEL.lo;
  LK.model.lo = was * 1.5; const same = B.MODEL.lo === was * 1.5; LK.model.lo = was;
  ok(same && LK.coarseOf === B.coarseOf && LK.fineOf === B.fineOf && LK.fluctuation === B.fluctuation && LK.TURN === B.TURN && LK.profile === B.profile,
    "the drawing's billows are the battle's: one MODEL, one set of look-ups");
}

/* ---- F averages one between the texels ---- */
const nz = B.noise();
{
  const r = B.rng(11), c = new Float64Array(4), f = new Float64Array(4), K = 60000, out = [];
  for (const s of [0.45, 0.85, 1.25]) {
    let sum = 0;
    for (let k = 0; k < K; k++) { B.sampleNoise(nz.data, r(), r(), r(), c, 3); B.sampleNoise(nz.data, r(), r(), r(), f, 3); sum += B.fluctuation(nz, s, B.coarseOf(c[0], c[1], c[2]), B.fineOf(f[0], f[1], f[2]), 1); }
    out.push(sum / K);
  }
  ok(out.every((m) => Math.abs(m - 1) < 0.02), 'F averages one between the texels, where the noise is read: ' + out.map((m) => m.toFixed(3)).join(', ') +
    ' at strengths 0.45, 0.85, 1.25 (tables made at the texels gave 0.97, 0.94, 0.90)');
}

/* ---- the billows roll on without a jump ---- */
{
  const ph = B.phase();
  let worst = 0, at = 0, prev = null;
  const vs = [];
  for (let a = 34; a <= 38; a += 0.0005) {
    ph.along = a; ph.rise = a / 2; B.offsets(ph.along, ph.rise, ph.oc, ph.of);
    const v = B.dense(nz, ph, 0.05, 0.08, 0.02, 7.3, 11.1, 1.6, 1.6, 1.4, 1.8, 0.85);
    if (prev != null && Math.abs(v - prev) > worst) { worst = Math.abs(v - prev); at = a; }
    prev = v; vs.push(v);
  }
  ok(worst < 0.03 * mean(vs), 'rolled on by the wind through where the old wrap was (36 m along, 18 m up), the billows at a place never jump: the most a ' +
    '0.5 mm roll changes them is ' + (100 * worst / mean(vs)).toFixed(2) + '% of their mean (at ' + at.toFixed(3) + ' m)');
}

/* ---- through a real screen: the mean kept, more light through (Jensen) ---- */
{
  const f = F.create(160, 100, open), K = SM.KINDS.HC, R = K.filler * K.merit / (127.5 * 0.9), air = { wx: 4, wy: 0, z0: 0.1, night: false };
  for (let k = 0; k < 200; k++) { for (let L = 0; L < 3; L++) F.inject(f, 30, 50, L, R * K.split[L] * 0.1); F.step(f, 0.1, air); }
  const lines = [];
  for (const down of [10, 25, 45]) for (let k = 0; k < 6; k++) { const x = 30 + down + k * 0.37, off = (k * 7.3) % 6 - 3; lines.push([x, 20 + off, 1.05, x + (k % 5 - 2) * 0.9, 80 + off, 1.05]); }
  f.time += 1e-6;                                   // the strengths are worked afresh for a new field time
  const even = flat(() => lines.map((l) => F.depth(f, ...l)));
  f.time += 1e-6;
  const ph0 = { ...f.billow, oc: [...f.billow.oc], of: [...f.billow.of] }, tau = [], T = [];
  for (let p = 0; p < 16; p++) {
    f.billow.along = ph0.along + p * 2.25; f.billow.rise = ph0.rise + p * 1.125; B.offsets(f.billow.along, f.billow.rise, f.billow.oc, f.billow.of);
    const r = lines.map((l) => F.depth(f, ...l)); tau.push(mean(r)); T.push(mean(r.map((v) => Math.exp(-v))));
  }
  const tE = mean(even), TE = mean(even.map((v) => Math.exp(-v))), tB = mean(tau), TB = mean(T);
  ok(Math.abs(tB / tE - 1) < 0.12, "through a screen the billows keep the line's mean depth: " + tB.toFixed(3) + ' against ' + tE.toFixed(3) + ' through the even mean');
  ok(TB > TE * 1.05, 'and let more light through on average (Jensen): ' + TB.toFixed(3) + ' against ' + TE.toFixed(3));
  /* a walk asked only whether its line is past some depth stops there, and no answer changes */
  const stop = 1.5, full = lines.map((l) => F.depth(f, ...l)), cut = lines.map((l) => F.depth(f, ...l, undefined, stop));
  const short = cut.filter((c, i) => c < full[i]).length;
  ok(cut.every((c, i) => (full[i] <= stop ? c === full[i] : c > stop)) && short > 0, 'a walk asked only whether its line is past ' + stop +
    ' stops there: lines short of it come out the same to the bit, lines past it still past it; ' + short + ' of ' + lines.length + ' walked short');
}

/* ---- a column too thin to matter: its plain mean ---- */
{
  const f = F.create(60, 60, open), K = SM.KINDS.HC, R = K.filler * K.merit / (127.5 * 0.9);
  F.inject(f, 30, 30, 1, R * 0.0004); F.step(f, 0.1, { wx: 1, wy: 0, z0: 0.1, night: false });
  const l = [10, 30.2, 1.6, 50, 30.6, 1.6];
  f.time += 1e-6; const on = F.depth(f, ...l);
  f.time += 1e-6; const off = flat(() => F.depth(f, ...l));
  ok(on > 0 && Math.abs(on - off) < 1e-12, 'a column nowhere thicker than a hundredth a metre is walked through its plain mean: ' + on.toExponential(3) + ' with billows, ' + off.toExponential(3) + ' without');
}

/* ---- a pair's line walked once a step of the field ---- */
{
  const S = CinderSim.Simulation;
  S.settings = { aiProfile: 'tactical', timeOfDay: 'day', weather: 'CLEAR', lighting: 'natural', environment: 'barren', squads: 2, scenario: 'none',
    compactLayout: '', mapSize: 120, armour: 'none', transport: 'none', fireSupport: 'none', fires: 'off', trees: 'none' };
  const s = new S(5), a = s.units.find((u) => u.team === 0 && u.alive !== false && !u.vehicle);
  /* a place the battle itself never asks about, so only these questions walk it */
  const b = { x: s.map.w * 0.5, y: s.map.h * 0.5, posture: 'stand' };
  s.smokeAdd('HC', (a.x + b.x) / 2, (a.y + b.y) / 2, { team: 0 });
  for (let k = 0; k < 90; k++) s.step(1 / 30);
  let walks = 0;
  const base = F.depth;
  F.depth = function () { walks++; return base.apply(this, arguments); };
  try {
    s.smokeClear(a, b); s.smokeClear(a, b); s.smokeAlready(a, b);
    const once = walks, t0 = s.smokeField.time;
    for (let n = 0; n < 10 && s.smokeField.time === t0; n++) s.step(1 / 30);
    walks = 0; s.smokeClear(a, b); s.smokeAlready(a, b);
    ok(once === 1 && walks === 1, "a pair's line is walked once a step of the field: three questions, " + once + ' walk; the field stepped on, ' + walks + ' more');
  } finally { F.depth = base; }
}

if (fail) { console.log(fail + ' failed'); process.exit(1); }
console.log('all passed');
