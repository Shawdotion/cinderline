/* On her rails 7.269: a jet's Sidewinder rails are one record (flight.ts GEAR rails), which her drawing hangs its rounds at
   and the armourers carry them to; she stands on her wheels. Shape and direction:
   - ON HER WHEELS: each jet's datum stands as high as her drawing has her wheels under it (GEAR h = the model's gearH),
     and her drawing has a round on each of her rails, a part of its own, where the battle's record has the rail
   - ON HER RAILS: a Viper home from a sortie has her rails empty; the armourers carry each Sidewinder to the rail itself
     (the tip rail, 1.73 m up, within a hand's breadth) and it is on her from then; armed, both are, and nothing is left
     lying by her
   - OUT OF REACH: a rail over the heads of the hands (the Su-27's tips, 2.25 m) is the lift truck's, and the rounds are
     on her rails after it as well
   node tests/test-onrails-7269.cjs */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert = require('node:assert/strict'), fs = require('node:fs'), path = require('node:path');
const TREE = path.resolve(process.env.TREE || GAME);
for (const [, f] of fs.readFileSync(path.join(TREE, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require(path.join(TREE, f)); }
require(path.join(TREE, 'portraits.js'));
require(path.join(TREE, 'air-models.js'));
const S = CinderSim.Simulation, FLT = CinderFlight, AM = CinderAirModels, dt = 1 / 30;
let n = 0;
function test(name, f) { f(); console.log('PASS ' + name); n++; }
/* the base of airbase.cjs, its jets of one type, one of them home from a sortie and being turned round */
function turned(model) {
  const C = globalThis.CinderCampaign, AB = S.airbaseModel;
  if (C && C.exerciseModel) C.exerciseModel.simulate = false;
  if (C && C.wingModel) C.wingModel.simulate = false;
  const c = C.newCampaign({ seed: 11, strength: 64, vehicles: 3 }); S.settings = C.placeSettings(c, 'base', { hour: 10 });
  const s = new S(4949); s.setAutoplay(true);
  const AIR = s.airbase, p = AIR.jets.find((q) => q.model === 'viper');
  if (model !== 'viper') { p.model = model; p.len = FLT.GEAR[model].len; p.span = FLT.GEAR[model].span; p.base.rails = null; for (let k = 0; k < FLT.GEAR[model].rails.length; k++) p.base.rails = (p.base.rails || []).concat(true); }
  AB.trial.inbound(s, p, .8, null);
  for (let i = 0; i < 30 * 400 && p.base.phase !== 'turn'; i++) { s.step(dt); AIR.sorties = AIR.sorties.filter((q) => q.state !== 'due'); }
  assert.equal(p.base.phase, 'turn', 'she is back and being turned round');
  return { s, AIR, p };
}
const centre = (mesh) => { const P = mesh.p; let x = 0, y = 0, z = 0; for (let i = 0; i < P.length; i += 3) { x += P[i]; y += P[i + 1]; z += P[i + 2]; } const k = P.length / 3; return [x / k, y / k, z / k]; };

test('ON HER WHEELS: each jet stands as high as her drawing has her wheels, and her drawing hangs a round on each rail the battle has', () => {
  for (const k of ['viper', 'hornet', 'flanker', 'hog', 'rook']) {
    const m = AM.MODELS[k](), K = FLT.GEAR[k], R = K.rails || [], parts = m.parts.filter((q) => q.rail != null);
    const at = parts.map((q) => centre(q.mesh));
    console.log('  ' + k + ': datum ' + K.h + ' m (drawn ' + m.gearH + '), rails ' + R.length + (R.length ? ' at ' + R.map((r) => (K.h + r[2]).toFixed(2)).join(', ') + ' m up' : ''));
    assert.equal(K.h, m.gearH, k + ': stands on her wheels');
    assert.equal(parts.length, R.length, k + ': a round drawn on each rail');
    /* her build has z to starboard: a rail to her left is drawn at -z (the round's middle a little ahead of its rail's point) */
    R.forEach((r, i) => assert.ok(Math.abs(at[i][2] + r[1]) < 0.02 && Math.abs(at[i][1] - r[2]) < 0.05 && Math.abs(at[i][0] - r[0]) < 0.3, k + ': the round drawn at its rail'));
  }
});

test('ON HER RAILS: a Viper home has her rails empty; three hands carry each Sidewinder to the tip rail itself, and armed, both are on her', () => {
  const { s, AIR, p } = turned('viper'), K = FLT.GEAR.viper;
  assert.deepEqual(p.base.rails, [false, false], 'home with her rails empty');
  const T = AIR.armTeams[0], ends = [];
  let was = null;
  for (let i = 0; i < 30 * 500 && !p.base.armedDone; i++) {
    s.step(dt);
    if (T.carry && T.carry.t && !was) was = { t: T.carry.t, rail: T.rails[T.loaded] };
    if (was && !T.carry) { ends.push({ rail: was.rail, rails: p.base.rails.slice() }); was = null; }
    if (was && T.carry && T.carry.phase === 'putting') was.z = was.t.pz != null ? was.t.pz : was.z;
  }
  const g0 = s.heightAt(p.x, p.y);
  for (const e of ends) console.log('  rail ' + e.rail.i + ': ' + (e.rail.z - g0).toFixed(2) + ' m up, her rails then ' + JSON.stringify(e.rails));
  console.log('  armed: ' + !!p.base.armedDone + ', her rails ' + JSON.stringify(p.base.rails) + ', stores ' + p.base.stores + ', rounds left lying ' + s.things.filter((t) => t.kind === 'aim9').length);
  assert.ok(p.base.armedDone && p.base.stores === 2, 'armed, two on her');
  assert.deepEqual(p.base.rails, [true, true], 'a round on each rail');
  assert.ok(ends.length === 2 && ends.every((e) => Math.abs(e.rail.z - g0 - (K.h + K.rails[e.rail.i][2])) < 1e-6), 'carried to the rail where she has it, 1.73 m up');
  assert.ok(ends[0].rails.filter(Boolean).length === 1, 'the first on her as it is put up, before the second');
  assert.equal(s.things.filter((t) => t.kind === 'aim9').length, 0, 'nothing left lying by her');
});

test('OUT OF REACH: the Su-27\'s tip rails, 2.25 m up, are over the hands\' heads: the lift truck puts the rounds up, and they are on her rails', () => {
  const { s, AIR, p } = turned('flanker');
  const T = AIR.armTeams[0];
  let carried = false, truck = false;
  for (let i = 0; i < 30 * 500 && !p.base.armedDone; i++) { s.step(dt); if (T.carry) carried = true; if (T.manual) truck = true; }
  console.log('  armed: ' + !!p.base.armedDone + ', by hand ' + carried + ', by the lift truck ' + truck + ', her rails ' + JSON.stringify(p.base.rails));
  assert.ok(p.base.armedDone && !carried && truck, 'armed by the lift truck, nobody pressing a round over his head');
  assert.deepEqual(p.base.rails, [true, true], 'on her rails after the lift truck');
});

console.log(n + ' passed');
