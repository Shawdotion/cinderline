/* Overhead 7.29: shape-and-direction checks. node tests/test-overhead-729.cjs
   The close-support jet flies low over the site and lets its retarded pair go there, clear of their burst; switched off
   it dives as in 7.28; a bomb falls through the battle's wind, and its pipper assumed the wind at the jet. */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert = require('node:assert/strict'), path = require('node:path'), fs = require('node:fs');
for (const [, f] of fs.readFileSync(path.join(GAME, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require(path.join(GAME, f)); }
const S = CinderSim.Simulation, FL = CinderFlight, M = S.airAttackModel, dt = 1 / 30;
let n = 0;
function test(name, f) { f(); console.log('PASS ' + name); n++; }

/* one strike called on the thickest knot of theirs, flown until our jet's first pair has burst */
function strike(seed) {
  const RB = S.roadBeds, was = RB && RB.on; if (RB) RB.on = false;
  try {
    S.settings = { aiProfile: 'tactical', timeOfDay: 'day', weather: 'CLEAR', lighting: 'natural', fires: 'off', drones: 0, factions: ['coalition', 'federation'], environment: 'woodland', mode: 'skirmish', mapSize: 240, squads: 4, armour: 'none', transport: 'none', fireSupport: 'full' };
    const s = new S(seed); s.setAutoplay(true);
    /* (Muzzles 7.30) test bed only: the battle is held open while the pass is watched. A small fight can be decided in the
       middle of the pass, and the aftermath clears the sky (aftermath.js); on seed 5 it was, once rounds left the muzzle. */
    s.beginAftermath = function () { this.result = null; this.endReason = null; };
    while (s.time < 2) s.step(dt);
    const en = s.units.filter(u => u.alive && u.team === 1);
    let best = en[0], bn = 0;
    for (const u of en) { const k = en.filter(v => Math.hypot(v.x - u.x, v.y - u.y) < 25).length; if (k > bn) { bn = k; best = u; } }
    const at = { x: best.x, y: best.y };
    s.callForFire(0, 'air', at, null, { force: true });
    const out = { phases: [], release: null, nearest: { d: Infinity, h: 0 }, burst: null };
    let id = null, last = null, seen = (M.fell || []).length;
    /* (Muzzles 7.30) watched on for 6 s after the burst: a pair let go 650 m short bursts about when the jet crosses, and
       stopping at the burst measured the crossing only when the battle happened to let it come first */
    while (s.time < 300 && !(out.burst && s.time > out.burst.at + 6)) {
      s.step(dt);
      const p = (s.aircraft || []).find(q => q.team === 0);
      if (p) {
        id = p.id; last = p;
        const ph = p.run && p.run.phase, h = p.z - FL.ground(s, p.x, p.y), d = Math.hypot(p.x - p.aim.x, p.y - p.aim.y);
        if (out.phases[out.phases.length - 1] !== ph) out.phases.push(ph);
        if (ph === 'RELEASE' && !out.release) out.release = { h };
        if (d < out.nearest.d) out.nearest = { d, h };
      }
      const fl = M.fell || [];
      for (; seen < fl.length; seen++) if (fl[seen].by === id && last && !out.burst) { const f = fl[seen]; out.burst = { at: s.time, jet: Math.hypot(last.x - f.x, last.y - f.y, last.z - FL.ground(s, f.x, f.y)) }; }
    }
    return out;
  } finally { if (RB) RB.on = was; }
}

test('The A-10 runs in low, lets its pair go there and crosses the site low; the bombs burst well behind it', () => {
  /* (Windage 7.32) the first of a few fights in which the pilot lets go: a pass can be dry (he crosses without the pipper on
     and goes round, or home), and which fight that is changes with every change to the ground battle (seed 5 was dry once
     rounds met the wind); what is checked is the low pass itself */
  let A = null;
  for (const seed of [5, 9, 3, 6, 7]) { A = strike(seed); if (A.release) break; }
  for (const ph of ['WHEEL', 'LETDOWN', 'RUNIN', 'RELEASE', 'OVER']) assert(A.phases.includes(ph), 'its phases: ' + A.phases.join(' '));
  assert(A.release && A.release.h > 60 && A.release.h < 375, 'it lets go low: ' + (A.release ? A.release.h.toFixed(0) : 'never'));
  assert(A.nearest.d < 100 && A.nearest.h < 300, 'it crosses the target low: ' + A.nearest.d.toFixed(0) + ' m off, ' + A.nearest.h.toFixed(0) + ' m up');
  assert(A.burst && A.burst.jet > 300, 'the jet is clear of the burst: ' + (A.burst ? A.burst.jet.toFixed(0) : 'no burst'));
});

test('Switched off, the same jet dives and lets go high, as in 7.28', () => {
  S.lowPassModel.on = false; S.bombAirModel.on = false;
  try {
    const B = strike(5);
    assert(B.phases.includes('DIVE') && !B.phases.includes('RUNIN'), 'it dives: ' + B.phases.join(' '));
    assert(B.release && B.release.h > 1000, 'it lets go above 1,000 m: ' + (B.release ? B.release.h.toFixed(0) : 'never'));
  } finally { S.lowPassModel.on = true; S.bombAirModel.on = true; }
});

test('A retarded bomb falls through the battle\'s wind: carried downwind, and a pipper with the jet\'s wind is near it', () => {
  S.settings = { squads: 2, mapSize: 240, mode: 'skirmish', fireSupport: 'none' };
  const s = new S(3);
  const drop = (wind, air) => {
    s.wind = wind;
    const z0 = FL.ground(s, 120, 120) + 150;
    return FL.flight(s, [120, 120, z0], [0, 180, 0], S.airAttackModel.low.bombDrag, null, 1 / 60, 30, undefined, false, air);
  };
  const calm = drop({ x: 0, y: 0 }, true), windy = drop({ x: 8, y: 0 }, true);
  const jetWind = CinderAir.wind(s, 120, 120, FL.ground(s, 120, 120) + 150, s.time), pip = drop({ x: 8, y: 0 }, { x: jetWind.x, y: jetWind.y, z: 0 });
  assert(windy.x - calm.x > 20, 'carried downwind: ' + (windy.x - calm.x).toFixed(1) + ' m');
  const off = Math.hypot(windy.x - pip.x, windy.y - pip.y);
  assert(off > .5 && off < 25, 'the pipper, with the wind at the jet, near it but not on it: ' + off.toFixed(1) + ' m');
});

/* ---- 7.29.1, from the tube ---- */
test('A shell lands where its firing makes it: on the aim with nothing wrong, long off a worn mortar while it beds in, downwind of a surface-wind met', () => {
  const SH = CinderShells;
  S.settings = { aiProfile: 'tactical', timeOfDay: 'day', weather: 'CLEAR', lighting: 'natural', fires: 'off', drones: 0, factions: ['coalition', 'federation'], environment: 'woodland', mode: 'skirmish', mapSize: 240, squads: 4, armour: 'none', transport: 'none', fireSupport: 'combined' };
  const aim = { x: 120, y: 120 };
  const along = (B, R, a) => (R.x - a.x) * Math.cos(B.fire) + (R.y - a.y) * Math.sin(B.fire);
  const across = (B, R, a) => -(R.x - a.x) * Math.sin(B.fire) + (R.y - a.y) * Math.cos(B.fire);
  /* nothing wrong: the FDC knows the tube, no hand, no bubble, no lot, bedded in, still air */
  const s = new S(5); s.wind = { x: 0, y: 0 };
  const B = SH.batteryOf(s, 0, 'mortar', aim), T = B.tubes[1], N = SH.NATURE.mortar;
  const keep = { lot: N.lot, settle: N.settle, cant: N.cant }; N.lot = 0; N.settle = 0; N.cant = 0; B.skill = 1e9;
  const known = T.known; T.known = T.wear;
  try { const D = SH.solve(s, B, T, aim), R = SH.fire(s, B, T, aim); assert(D && Math.hypot(R.x - aim.x, R.y - aim.y) < 3, 'on the aim: ' + Math.hypot(R.x - aim.x, R.y - aim.y).toFixed(1) + ' m'); }
  finally { N.lot = keep.lot; N.settle = keep.settle; N.cant = keep.cant; B.skill = .75; T.known = known; T.data = null; }
  /* a real battery: its first rounds jump as the baseplate beds in; a cross wind carries the bombs over its surface-wind met */
  const s2 = new S(5); s2.wind = { x: 0, y: 8 };
  const B2 = SH.batteryOf(s2, 0, 'mortar', aim), T2 = B2.tubes[1], first = [], later = [], side = [];
  for (let i = 0; i < 14; i++) { const R = SH.fire(s2, B2, T2, aim); (i < 2 ? first : i >= 6 ? later : []).push(along(B2, R, aim)); side.push(across(B2, R, aim)); }
  const mean = a => a.reduce((x, y) => x + y, 0) / a.length;
  assert(mean(first) > mean(later) + 3, 'the first rounds longer as it beds in: ' + mean(first).toFixed(1) + ' vs ' + mean(later).toFixed(1));
  assert(Math.abs(mean(side)) > 5, 'carried across by the wind aloft: ' + mean(side).toFixed(1) + ' m');
  const G = SH.batteryOf(s2, 0, 'gun', aim), gs = [];
  for (const Tg of G.tubes) for (let i = 0; i < 8; i++) { const a = { x: aim.x + G.ax * Tg.off, y: aim.y + G.ay * Tg.off }; gs.push(across(G, SH.fire(s2, G, Tg, a), a)); }
  assert(Math.abs(mean(gs)) < 6, 'the guns, firing through a met message, are not: ' + mean(gs).toFixed(1) + ' m');
});

test('A war battle\'s helicopter pass is a gunship flown by its rotor, called onto the target on station, and home after', () => {
  const RB = S.roadBeds, was = RB && RB.on; if (RB) RB.on = false;
  try {
    S.settings = { aiProfile: 'tactical', timeOfDay: 'day', weather: 'CLEAR', lighting: 'natural', fires: 'off', drones: 0, factions: ['coalition', 'federation'], environment: 'woodland', mode: 'skirmish', mapSize: 240, squads: 4, armour: 'none', transport: 'none', fireSupport: 'air' };
    const s = new S(5); s.setAutoplay(true);
    s.warAir = [[{ id: 'w2', name: 'REAPER 2', type: 'helo', model: 'apache', passes: 1 }], []];
    while (s.time < 2) s.step(dt);
    const en = s.units.filter(u => u.alive && u.team === 1);
    s.callForFire(0, 'air', { x: en[0].x, y: en[0].y }, null, { force: true });
    let h = null, ran = false;
    while (s.time < 300) { s.step(dt); h = h || (s.rotors || []).find(r => r.warPass); if (h && h.state === 'ATTACK') ran = true; if (h && h.state === 'GONE') break; }
    assert(h && h.callsign === 'REAPER 2' && (s.rotors || []).includes(h), 'a gunship under the war\'s name: ' + (h && h.callsign));
    assert(!s.aircraft.some(p => p.callsign === 'REAPER 2'), 'not 7.10\'s sliding pass');
    assert(ran && h.warPass.called, 'called onto the target and ran in on it');
    assert(h.state === 'GONE', 'and went home: ' + h.state);
  } finally { if (RB) RB.on = was; }
});

console.log(n + ' passed');
