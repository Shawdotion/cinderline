/* Contact 7.74: a body meets a body, and both feel it. Shape and direction only.
   - a man running into a full drum moves it at about J/m of the law and comes on slower; an S7 moves it more and keeps more
   - a sandbag wall gives where he meets it, and an S7 shifts many more bags than a rifleman
   - a parked car lurches on its springs when he runs into it, and he comes back off it
   - a man who sees his way stops short of a wall as before: no meeting
   - an S7 that runs into a standing man bowls him over and runs on
   - a push is held to what his feet hold (the braced share of the ground's grip), and an S7's is the greater
   node tests/test-contact-774.cjs */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert = require('node:assert/strict'), fs = require('node:fs'), path = require('node:path');
for (const [, f] of fs.readFileSync(path.join(GAME, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require('../game/' + f); }
const S = CinderSim.Simulation, CM = S.contactModel, DT = 1 / 30;
/* (Breaking trail 7.82) the lab's lane lies under its winter district's own snow (barren, seed 5), and a man sprinting in
   it now goes at what the snow lets him (trail.ts): in 9 s he never reaches the drum. These meetings are on the ground
   they were written for; the walk in snow is test-trail's. */
if (S.trailModel) S.trailModel.on = false;
let n = 0; const test = (name, fn) => { fn(); console.log('PASS ' + name); n++; };

/* The lab's bare lane: a runner (a rifleman of the Compact, or an S7) 25 m from what stands at its end. */
function lane(who, place, go) {
  S.settings = { aiProfile: 'tactical', timeOfDay: 'day', weather: 'CLEAR', lighting: 'natural', environment: 'barren', mode: 'sandbox', mapSize: 180, squads: 0,
    armour: 'none', transport: 'none', fireSupport: 'none', fires: 'off', drones: 0, factions: ['coalition', 'machines'], trees: 'none' };
  const s = new S(5); s.setAutoplay && s.setAutoplay(false);
  for (let pass = 0; pass < 4; pass++) for (const ob of s.objects.slice()) if (ob.hp > 0 && !ob.editorRemoved && ob.y > 40 && ob.y < 90 && ob.x > 10 && ob.x < 170) s.sandboxApply({ kind: 'erase', x: ob.x, y: ob.y });
  const team = who === 'man' ? 0 : 1;
  s.sandboxApply({ kind: 'RIFLE', x: 30, y: 60, team, rotation: 0, behavior: 'hold' });
  const u = s.units.filter(q => q.team === team).at(-1);
  if (who === 'S7') { u.series = 7; u.form = 'frame'; u.mb = null; s.mechBody(u); u.physique = undefined; }
  for (let k = 0; k < 2; k++) { s.sandboxApply({ kind: 'RIFLE', x: 150 + k * 2, y: 150, team: 0, rotation: 0, behavior: 'hold' }); s.sandboxApply({ kind: 'RIFLE', x: 155 + k * 2, y: 150, team: 1, rotation: 0, behavior: 'hold' }); }
  const what = place(s, team);
  s.thinkUnit = function (q) { if (q === u || what && what.w === q) return; }; s.shoot = function () {};
  Object.assign(u, { x: 30, y: 60, path: [], paceOrder: 'walk', posture: 'stand', angle: 0, facing: 0, roe: 'hold' });
  for (let k = 0; k < 10; k++) s.step(DT);
  for (const k in CM.stats) CM.stats[k] = 0;
  u.paceOrder = go || 'sprint'; u.pace = go || 'sprint'; u.goThrough = true;
  const P = []; for (let k = 1; k <= 60; k++) P.push({ x: 30 + k, y: 60 }); u.path = P;
  return { s, u, what };
}
const speed = o => Math.hypot(o._vx || o.vx || 0, o._vy || o.vy || 0);
function run(L, secs, each) { for (let k = 0; k < Math.round(secs / DT); k++) { L.s.step(DT); if (each) each(k); } }

test('a full drum moves at about J/m, and the man comes on slower; an S7 moves it more and keeps more', () => {
  const out = {};
  for (const who of ['man', 'S7']) {
    const L = lane(who, s => ({ t: s.thingAdd('drum', { x: 56, y: 60 }) }));
    const t = L.what.t, M = L.s.locoMass(L.u);
    let v0 = 0, tv = 0, after = null, met = false;
    run(L, 9, () => { const v = speed(L.u); if (!met) v0 = Math.max(v0, v); tv = Math.max(tv, Math.hypot(t.vx, t.vy)); if (!met && CM.stats.things > 0) { met = true; after = v; } });
    assert.ok(met, who + ' never met the drum');
    const mu = M * t.m / (M + t.m), law = (1 + CM.e.body) * mu * v0 / t.m;
    assert.ok(tv > 0.7 * law && tv < 1.6 * law, who + ': the drum went ' + tv.toFixed(2) + ' m/s, the law says ' + law.toFixed(2));
    out[who] = { tv, after, v0 };
  }
  assert.ok(out.S7.tv > out.man.tv * 1.8, 'the S7 moved the drum ' + out.S7.tv.toFixed(2) + ' m/s, the man ' + out.man.tv.toFixed(2));
  assert.ok(out.S7.after > out.man.after, 'the S7 kept ' + out.S7.after.toFixed(2) + ' m/s, the man ' + out.man.after.toFixed(2));
});

test('a sandbag wall gives where he meets it: an S7 shifts many more bags than a rifleman', () => {
  const moved = {};
  for (const who of ['man', 'S7']) {
    const L = lane(who, s => { s.sandboxApply({ kind: 'sandbags', x: 56.5, y: 60, team: 1, rotation: 90 }); return {}; });
    const p0 = new Map();
    run(L, 9, () => { for (const t of L.s.things || []) if (t.kind === 'sandbag') { if (!p0.has(t)) p0.set(t, [t.px, t.py]); } });
    moved[who] = [...p0].filter(([t, p]) => Math.hypot(t.px - p[0], t.py - p[1]) > 0.05).length;
  }
  assert.ok(moved.S7 > 2 * Math.max(1, moved.man), 'bags shifted: S7 ' + moved.S7 + ', man ' + moved.man);
});

test('a parked car lurches on its springs when he runs into it, and he comes back off it', () => {
  const L = lane('man', (s, team) => { s.sandboxApply({ kind: 'utility', x: 56.5, y: 60, team, rotation: 90 }); return { v: (s.vehicles || []).at(-1) }; });
  const v = L.what.v; let cv = 0, mode = null;
  run(L, 9, () => { if (v && v._ch) cv = Math.max(cv, Math.hypot(v._ch.vx, v._ch.vy)); if (L.u.mbal && L.u.mbal.mode && L.u.mbal.mode !== 'steady') mode = mode || L.u.mbal.mode; });
  assert.ok(CM.stats.hulls > 0, 'he never met the car');
  assert.ok(cv > 0.05 && cv < 1, 'the car moved ' + cv.toFixed(3) + ' m/s');
  assert.ok(mode === 'sway' || mode === 'stagger' || mode === 'falling', 'he did not come back off it: ' + mode);
});

test('a man who sees his way stops short of a wall as before: no meeting', () => {
  const L = lane('man', s => { s.sandboxApply({ kind: 'wall', x: 56.5, y: 60, team: 1, rotation: 90 }); return {}; });
  L.u.goThrough = false;
  run(L, 9);
  assert.equal(CM.stats.bumps, 0, 'a man who could see the wall met it ' + CM.stats.bumps + ' times');
  assert.ok(L.u.x > 54 && L.u.x < 56.3, 'he stopped at ' + L.u.x.toFixed(2));
});

test('an S7 that runs into a standing man bowls him over and runs on', () => {
  const L = lane('S7', s => { s.sandboxApply({ kind: 'RIFLE', x: 56, y: 60, team: 0, rotation: 180, behavior: 'hold' }); const w = s.units.filter(q => q.team === 0).at(-1); Object.assign(w, { angle: Math.PI, facing: Math.PI, roe: 'hold' }); return { w }; });
  const w = L.what.w; let fell = false, past = false;
  run(L, 9, () => { if (w.thrown || w.mbal && (w.mbal.mode === 'falling' || w.mbal.mode === 'down')) fell = true; if (L.u.x > w.x + 1) past = true; });   // (Off his feet 7.78) bowled into the flight
  assert.ok(CM.stats.men > 0, 'they never met');
  assert.ok(fell, 'the man was not bowled over');
  assert.ok(past, 'the S7 did not run on past him');
});

test('a push is held to what his feet hold, and an S7 pushes harder than a man', () => {
  const F = {};
  for (const who of ['man', 'S7']) {
    const L = lane(who, s => ({ t: s.thingAdd('drum', { x: 53, y: 60 }) }), 'walk');
    Object.assign(L.u, { x: 50 }); const P = []; for (let k = 1; k <= 40; k++) P.push({ x: 50 + k, y: 60 }); L.u.path = P;
    run(L, 6);
    const M = L.s.locoMass(L.u), MB = S.menBalanceModel, hold = MB.hold.braced * 0.8 * M * 9.81;
    assert.ok(CM.stats.pushes > 0, who + ' never pushed');
    assert.ok(CM.stats.maxF <= hold * 1.001, who + ' pushed ' + CM.stats.maxF.toFixed(0) + ' N, more than his feet hold (' + hold.toFixed(0) + ')');
    F[who] = CM.stats.maxF;
  }
  assert.ok(F.S7 > 1.5 * F.man, 'the S7 pushed ' + F.S7.toFixed(0) + ' N, the man ' + F.man.toFixed(0));
});

console.log(n + ' passed');
