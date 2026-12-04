/* Under load 7.254: one man under a load struggles as a team does; he leans away from it over his feet; soldiers of the
   other side hear a working party; the airfield's armourers put a Sidewinder up by hand. Shape and direction:
   - ALONE: a crate near his best comes up slower than a light one, is set down to rest on a long haul and still gets
     there, and he is heard straining; spent, he cannot get up one he would lift fresh, says so and leaves it
   - BRACED: he leans back under a crate by the balance of the two of them over his feet, aside away from a can in one
     hand, upright again once it is down; drawn so, his head goes back and his feet stay
   - OVERHEARD: by night a sentry 40 m off hears four men groaning under a log; a mate hears no news in it; in a strong
     wind the sentry does not; past where the sound field was worked out to, the level is the level function's
   - ARMED BY HAND: a Viper turned round has both Sidewinders carried to her rails by three hands each and put up
   node tests/test-underload-7254.cjs */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert = require('node:assert/strict'), fs = require('node:fs'), path = require('node:path');
const TREE = path.resolve(process.env.TREE || GAME);
for (const [, f] of fs.readFileSync(path.join(TREE, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require(path.join(TREE, f)); }
require(path.join(TREE, 'portraits.js'));
const S = CinderSim.Simulation, TH = CinderThings.model, GP = S.graspModel, HB = S.handleModel, CRY = S.cryModel, dt = 1 / 30;
let n = 0;
function test(name, f) { f(); console.log('PASS ' + name); n++; }
function yard(tod, size) {
  S.settings = { mode: 'sandbox', environment: 'barren', weather: 'CLEAR', timeOfDay: tod || 'day', season: 'spring', atlas: false, squads: 2, mapSize: size || 240, drones: 0 };
  const s = new S(741);
  for (const w of s.units) { w.alive = false; w.editorRemoved = true; w.withdrawnOff = true; w.path = []; }
  return s;
}
const run = (s, secs, f) => { for (let i = 0; i < secs * 30; i++) { s.step(dt); if (s.result) { s.result = null; s.endReason = null; } if (f && f()) return true; } return false; };
const place = (s, x, y, team, rot) => { s.sandboxApply({ kind: 'RIFLE', x, y, team: team || 0, count: 1, stance: 'stand', behavior: 'hold', rotation: rot == null ? 90 : rot }); return s.units.filter(w => w.alive && !w.editorRemoved).pop(); };
const best = (s, u) => HB.lift * HB.strOf(s, u);
const deg = r => r * 180 / Math.PI;

/* one man and a crate of share k of his best, hauled 60 m; spent: his whole body's fatigue before he starts */
function haul(k, spent, secs) {
  const s = yard(), u = place(s, 120, 60); run(s, 1);
  const t = s.thingAdd('crate', { x: 120, y: 60.9, yaw: 0 }, { m: k * best(s, u) }); run(s, 0.5);
  if (spent) u.fatigue = spent;
  const V = {}, z0 = t.pz, t0 = s.time, to = { x: 120, y: 120 }, r0 = HB.stats.rests || 0, f0 = HB.stats.failed || 0;
  s.effortLog = (w, kk) => { if (w === u) V[kk] = (V[kk] || 0) + 1; };
  s.haulStart(u, t, to, 'Carrying it');
  let up = null, rose = 0;
  run(s, secs || 200, () => { if (up == null && t.pz - z0 > 0.4) up = s.time - t0; rose = Math.max(rose, t.pz - z0); return !u.haul; });
  return { s, u, t, up, rose, V, rests: (HB.stats.rests || 0) - r0, failed: (HB.stats.failed || 0) - f0, off: Math.hypot(t.px - to.x, t.py - to.y), sounds: Object.values(V).reduce((a, b) => a + b, 0) };
}

test('ALONE: a crate near his best comes up slower, is rested on the way and still gets there, and he strains aloud; spent, he cannot get one up', () => {
  const A = haul(0.4), B = haul(0.92);
  console.log('  0.4 of his best: up ' + A.up.toFixed(1) + ' s, ' + A.rests + ' rests, ' + A.off.toFixed(1) + ' m off, heard ' + JSON.stringify(A.V));
  console.log('  0.92 of his best: up ' + B.up.toFixed(1) + ' s, ' + B.rests + ' rests, ' + B.off.toFixed(1) + ' m off, heard ' + JSON.stringify(B.V));
  assert.ok(B.up > A.up + 0.3, 'slower up near his best');
  assert.ok(B.rests >= 1 && A.rests === 0, 'set down to rest his hands under the heavy one only');
  assert.ok(A.off < 1 && B.off < 1, 'both got there');
  assert.ok((B.V.strain || 0) >= 4 && A.sounds <= 1, 'the heavy one heard straining, the light one near silent');
  const C = haul(0.95, 0.9, 20);
  console.log('  spent (fatigue 0.9), 0.95 of his fresh best: rose ' + C.rose.toFixed(2) + ' m; ' + C.u.intent + '; heard ' + JSON.stringify(C.V));
  assert.equal(C.failed, 1, 'given up');
  assert.ok(C.rose < HB.rose, 'it never came up off the ground');
  assert.ok(!S.handleModel.carryOf(C.u, C.t) && !CinderHandle.canLift(C.s, C.u, C.t), 'he has let it go, and does not try it again at once');
});

test('BRACED: he leans back under a crate by the balance over his feet, aside from a can in one hand, upright again after; drawn so', () => {
  const s = yard(), u = place(s, 120, 60), v = place(s, 124, 60); run(s, 1);
  const t = s.thingAdd('crate', { x: 120, y: 60.9, yaw: 0 }, { m: 30 }), c = s.thingAdd('jerrycan', { x: 124, y: 60.7, yaw: 0 }); run(s, 0.5);
  s.haulStart(u, t, { x: 120, y: 140 }, 'Carrying it'); s.haulStart(v, c, { x: 124, y: 140 }, 'Carrying it');
  let nb = 0, back = 0, nv = 0, side = 0;
  run(s, 20, () => {
    if (u.haul && u.haul.phase === 'carry' && !u.hands && s.time > 6) { nb++; back += u.braceBack || 0; }
    if (v.haul && v.haul.phase === 'carry' && !v.hands && s.time > 6) { nv++; side += v.braceSide || 0; }
    return false;
  });
  back /= Math.max(1, nb); side /= Math.max(1, nv);
  const b = s.bodyOf(u), M = b.mass + S.outfitKg(u, s), h = 0.56 * b.stature, k = b.stature / 1.75, A = HB.carry.arms.at;
  const sum = Math.asin(t.m * A[0] * k / (M * h + t.m * A[2] * k));
  console.log('  30 kg crate: ' + deg(back).toFixed(1) + ' degrees back (the balance: ' + deg(sum).toFixed(1) + '); the can in his right hand: ' + deg(side).toFixed(1) + ' degrees to his left');
  assert.ok(Math.abs(back - sum) < 1 * Math.PI / 180 && back > 2 * Math.PI / 180, 'back by the balance over his feet');
  assert.ok(side > 1 * Math.PI / 180, 'aside, away from the can');
  run(s, 200, () => !u.haul && !v.haul);
  run(s, 3);
  assert.ok(Math.abs(u.braceBack || 0) < 0.003 && Math.abs(v.braceSide || 0) < 0.003, 'upright again with his hands free');
  const RD = CinderRagdoll, J = RD.J, P0 = new Float64Array(120), P1 = new Float64Array(120), base = { x: 10, y: 10, g: 0, facing: 0, posture: 'stand', moving: false, pace: 'walk', weapon: 'RIFLE' };
  RD.livingPose(P0, base); RD.livingPose(P1, Object.assign({}, base, { brace: { back: 0.1, side: 0, sink: 0.04 } }));
  assert.ok(P1[J.head * 3] < P0[J.head * 3] - 0.1 && P1[J.lFo * 3] === P0[J.lFo * 3], 'drawn: his head back over his feet, his feet where they were');
});

test('OVERHEARD: by night a sentry 40 m off hears men groaning under a log, a mate takes no news, a strong wind hides them; the field answers past its reach', () => {
  const heard = (wind) => {
    const s = yard('night', 600), X = 300, Y = 300, men = [];
    if (s.wind) { s.wind.x = wind; s.wind.y = 0; }
    for (let i = 0; i < 4; i++) men.push(place(s, X + (i - 1.5) * 1.6, Y, 0, 90));
    const foe = place(s, X, Y - 40, 1, 270), mate = place(s, X + 40, Y + 10, 0, 0);
    run(s, 1);
    const r = 0.16, log = s.thingAdd('hull', { x: X, y: Y + 5, yaw: 0 }, { parts: [{ c: [0, 0, 0], r, hz: 153 / (TH.density.wood * Math.PI * r * r * 2) * 1, axis: 'x' }], density: TH.density.wood, mat: 'wood', label: 'Log' });
    run(s, 1);
    foe.memory = null;
    const P = S.carryPlan(s, log, men); s.teamCarryTo(men.slice(0, P.n), log, { x: X, y: Y + 19 }, P);
    let at = null;
    run(s, 40, () => { if (foe.memory && foe.memory.heard === 'effort') { at = s.time; return true; } return false; });
    return { at, mateNews: !!(mate.cries && Object.keys(mate.cries).length), T: s.cryThreshold(foe) };
  };
  const calm = heard(0), gale = heard(10);
  console.log('  still night: the sentry heard them ' + (calm.at != null ? 'at ' + calm.at.toFixed(1) + ' s' : 'never') + ' (his threshold ' + calm.T.toFixed(1) + ' dB); 10 m/s: ' + (gale.at != null ? 'at ' + gale.at.toFixed(1) + ' s' : 'never') + ' (' + gale.T.toFixed(1) + ' dB)');
  assert.ok(calm.at != null, 'heard by night in still air');
  assert.ok(!calm.mateNews, 'a mate takes no casualty news from it');
  assert.ok(gale.at == null && gale.T > calm.T + 6, 'not heard over a strong wind');
  /* the field past its reach: the level function, not the roofs' level */
  const s = yard('night', 600), ev = { kind: 'grunt', x: 300, y: 300, L1: 78, indoor: false, t: 0 }, F = s.soundFieldFor(ev);
  const r = F.G.maxP + 20, Lf = s.fieldLevelAt(F, 300 + r, 300, false), Lp = s.soundLevelAt(78, 300, 300, 300 + r, 300);
  console.log('  a 78 dB groan\'s field reaches ' + F.G.maxP.toFixed(0) + ' m; at ' + r.toFixed(0) + ' m it gives ' + Lf.toFixed(1) + ' dB, the level function ' + Lp.toFixed(1));
  assert.ok(Math.abs(Lf - Lp) < 0.01, 'past its reach the field is the level function');
});

test('ARMED BY HAND: a Viper turned round has both Sidewinders carried to her rails by three hands and put up', () => {
  const C = globalThis.CinderCampaign, AB = S.airbaseModel;
  if (C && C.exerciseModel) C.exerciseModel.simulate = false;
  if (C && C.wingModel) C.wingModel.simulate = false;
  const c = C.newCampaign({ seed: 11, strength: 64, vehicles: 3 }); S.settings = C.placeSettings(c, 'base', { hour: 10 });
  const s = new S(4949); s.setAutoplay(true);
  const AIR = s.airbase, p = AIR.jets.find((q) => q.model === 'viper');
  AB.trial.inbound(s, p, .8, null);
  for (let i = 0; i < 30 * 400 && p.base.phase !== 'turn'; i++) { s.step(dt); AIR.sorties = AIR.sorties.filter((q) => q.state !== 'due'); }
  assert.equal(p.base.phase, 'turn', 'she is back and being turned round');
  const T = AIR.armTeams[0], crews = new Set(), torn0 = GP.stats.torn;
  for (let i = 0; i < 30 * 500 && !p.base.armedDone; i++) { s.step(dt); if (T.carry && T.carry.men) crews.add(T.carry.men.length); }
  console.log('  armed: ' + !!p.base.armedDone + ', stores on her rails ' + (p.base.stores || 0) + ', crews of ' + [...crews].join(', ') + ', holds torn ' + (GP.stats.torn - torn0));
  assert.ok(p.base.armedDone && p.base.stores === 2, 'both missiles put up by hand');
  assert.ok([...crews].every((k) => k >= 3), 'three hands to each 85 kg missile');
  assert.equal(GP.stats.torn - torn0, 0, 'nobody\'s hold torn');
});

console.log(n + ' passed');
