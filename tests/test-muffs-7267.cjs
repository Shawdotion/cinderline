/* Muffs 7.267: what is in or over a man's ears (ear-defence.ts), what he hears through it, and what his fire does to him.
   Shape and direction:
   - what each army has: electronic cups under the Compact's high-cut, an in-ear set where a helmet comes down over the ears,
     plugs in pockets, ear defenders only where nothing is over the ears
   - when they are in: an electronic set whenever he is in the fight; plugs for a loud task from a set place, out on the move;
     on the range every shooter's
   - what they take off: plugs most at the top; an electronic set gives quiet sound back in its band
   - a quiet sound's reach: plugs cost him in a quiet place and little in a loud one
   - his own fire: an open ear's shift grows shot by shot and recovers; plugs keep it off; a blast close stuns, a rifle not
   - heard through (gunaudio.ts): the filters take each octave within a decibel of the curve, within 4 dB between them
   - drawn: cups over the ears, plugs in them, a band over a bare head
   - switched off: open ears
   node tests/test-muffs-7267.cjs   (TREE=<dir> for another tree) */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert = require('node:assert/strict'), path = require('node:path'), fs = require('node:fs');
const TREE = path.resolve(process.env.TREE || GAME);
for (const [, f] of fs.readFileSync(path.join(TREE, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require(path.join(TREE, f)); }
const S = CinderSim.Simulation, HEAR = S.earDefenceModel;
let pass = 0, fail = 0;
const test = (name, fn) => { try { fn(); pass++; console.log('PASS ' + name); } catch (e) { fail++; console.log('FAIL ' + name + '\n     ' + (e && e.stack || e)); } };
const battle = (a, b, seed = 3, tod = 'day') => { S.settings = { aiProfile: 'tactical', timeOfDay: tod, weather: 'CLEAR', fires: 'off', drones: 0, factions: [a, b], mode: 'skirmish', mapSize: 240, squads: 4, armour: 'none', transport: 'none', fireSupport: 'none' }; return new S(seed); };
const men = (s, team) => s.units.filter((u) => u.team === team && !u.vehicle && !u.zombie);

test('what each army has: cups under a high-cut, an in-ear set under a helmet over the ears, plugs in pockets', () => {
  const s = battle('coalition', 'federation');
  const C = men(s, 0).map((u) => S.earsOf(u, s)), Z = men(s, 1).filter((u) => u.headgear === 'helmet').map((u) => S.earsOf(u, s));
  assert.ok(C.every((e) => e.carry.includes('electronic')), 'every Compact man has electronic cups (his high-cut is cut away for them)');
  assert.ok(Z.every((e) => !e.carry.includes('electronic') && e.carry.includes('foam')), 'Zarechye\'s helmet comes over the ears: no cups, plugs in every pocket');
  assert.ok(Z.some((e) => e.carry.includes('inear')), 'an in-ear set on some of them');
  const s2 = battle('baseline', 'militia');
  for (const u of men(s2, 1)) { const e = S.earsOf(u, s2); if (e.carry.includes('muffs')) assert.notEqual(u.headgear, 'helmet', 'ear defenders only where nothing is over his ears'); }
});

test('when they are in: an electronic set in the fight; plugs for a loud task from a set place; on the range every shooter', () => {
  const s = battle('coalition', 'baseline');
  for (let i = 0; i < 90; i++) s.step(1 / 30);
  assert.ok(men(s, 0).filter((u) => u.alive).every((u) => S.earsOf(u, s).worn === 'electronic'), 'the Compact\'s sets on');
  const mg = men(s, 1).find((u) => u.alive && u.weapon === 'MG' && S.earsOf(u, s).carry.join() === 'foam');
  const rifle = men(s, 1).find((u) => u.alive && u.weapon === 'RIFLE' && S.earsOf(u, s).carry.length === 1);
  assert.ok(mg && rifle);
  mg.posture = 'prone'; mg.path = []; mg.behavior = 'hold'; rifle.path = [{ x: rifle.x + 30, y: rifle.y }];
  /* (Ear kit 7.284) his hands roll and push each foam plug in now (ear-kit.ts: some 6 s of rolling, his ear pulled up, held
     while it swells), so he is given 15 s where Muffs' count gave him 6 */
  for (let i = 0; i < 15 * 30; i++) { mg.posture = 'prone'; mg.path = []; rifle.path = [{ x: rifle.x + 30, y: rifle.y }]; s.step(1 / 30); }
  assert.equal(S.earsOf(mg, s).worn, 'foam', 'a machine gunner set up has his plugs in');
  assert.equal(S.earsOf(rifle, s).worn, null, 'a rifleman on the move does not');
});

test('what they take off: plugs most at the top; an electronic set gives quiet sound back in its band', () => {
  const s = battle('coalition', 'baseline');
  const c = men(s, 0)[0], b = men(s, 1).find((u) => S.earsOf(u, s).carry.includes('foam'));
  S.earsOf(c, s).worn = 'electronic'; const eb = S.earsOf(b, s); eb.worn = 'foam'; eb.fit = 1;
  assert.ok(s.hearFloor(b, 4000) > s.hearFloor(b, 250) + 5, 'foam takes more off at 4 kHz than at 250 Hz');
  assert.ok(s.hearFloor(b, 1000) > 25, 'well fitted, some 30 dB at 1 kHz');
  assert.ok(s.hearFloor(c, 1000) < 0, 'electronic: quiet sound back, a little over the open ear');
  assert.ok(s.hearFloor(c, 125) > 5, 'under its band, the cup\'s own attenuation');
  eb.fit = 0; assert.ok(s.hearFloor(b, 1000) < 20, 'a recruit\'s plugs, pushed in badly, half of it');
});

test('a quiet sound\'s reach: plugs cost him in a quiet place, little in a loud one', () => {
  const s = battle('baseline', 'militia', 3, 'night'), b = men(s, 0).find((u) => S.earsOf(u, s).carry.includes('foam')), e = S.earsOf(b, s);
  e.worn = 'foam'; e.fit = 1;
  const bg = s.soundBackground; s.soundBackground = () => 30;
  const quiet = s.hearQuiet(b, 1000); s.soundBackground = () => 75; const loud = s.hearQuiet(b, 1000); s.soundBackground = bg;
  assert.ok(quiet < .4, 'at 30 dB of background a quiet sound\'s reach is a third (' + quiet.toFixed(2) + ')');
  assert.ok(loud > .95, 'over a loud place\'s noise it is as it was (' + loud.toFixed(2) + ')');
  e.worn = null; assert.equal(s.hearQuiet(b, 1000), 1);
});

test('his own fire: an open ear\'s shift grows shot by shot and recovers; plugs keep it off; a blast stuns, a rifle not', () => {
  const s = battle('baseline', 'militia'), u = men(s, 0)[0], v = men(s, 0)[1], e = S.earsOf(u, s), ev = S.earsOf(v, s);
  e.worn = null; e.tts = 0; ev.worn = 'foam'; ev.fit = 1; ev.tts = 0;
  v.x = u.x + 1; v.y = u.y; u.deafUntil = 0; v.deafUntil = 0;
  s.earDose('rifle', u, 'm4a1_556'); const one = e.tts; s.earDose('rifle', u, 'm4a1_556');
  assert.ok(one > 3 && e.tts > one, 'the shooter\'s own ear: ' + one.toFixed(1) + ' dB, then ' + e.tts.toFixed(1));
  assert.ok(ev.tts < .5, 'his mate a metre off with his plugs in: ' + ev.tts.toFixed(2) + ' dB');
  assert.ok(!(u.deafUntil > s.time), 'a rifle does not stun the man who fires it');
  const at = e.tts; s.time += 60; assert.ok(s.hearFloor(u, 4000) < at * .45, 'a minute on, most of it gone');
  s.earDose('blast', { x: u.x + 2, y: u.y }); assert.ok(u.deafUntil > s.time, 'a grenade two metres off stuns him');
});

test('heard through: each octave within a decibel of the curve, within 4 dB between them', () => {
  const G = globalThis.CinderGunAudio || require(path.join(TREE, 'gunaudio.js'));
  assert.ok(G && G.fitProtector && G.protDb, 'the page\'s fit');
  for (const k of ['foam', 'muffs', 'electronic', 'inear']) {
    const il = HEAR.kinds[k].il, g = G.fitProtector(il.map((v) => -v), 48000);
    G.PROT.f.forEach((f, i) => assert.ok(Math.abs(G.protDb(g, f, 48000) + il[i]) < 1.2, k + ' at ' + f + ' Hz'));
    for (let i = 0; i < 6; i++) { const fm = G.PROT.f[i] * Math.SQRT2, want = -(il[i] + il[i + 1]) / 2; assert.ok(Math.abs(G.protDb(g, fm, 48000) - want) < 4, k + ' between ' + G.PROT.f[i] + ' and ' + G.PROT.f[i + 1]); }
  }
});

test('drawn: cups over the ears, plugs in them, a band over a bare head', () => {
  globalThis.window = globalThis;
  for (const f of ['head-mesh.js', 'head-style-toynose.js', 'helmet-mesh.js']) require(path.join(TREE, f));
  const HM = globalThis.CinderHeadMesh;
  const draw = (o) => { const T = []; const K = { col: (h) => h, shade: (c) => c, MAT_CLOTH: 0, tri: (a, b, c, col) => T.push([a, b, c, col]) }; HM.styles.toynose.draw(K, Object.assign({ c: [0, 0, 0], up: [0, 0, 1], fwd: [1, 0, 0], r: .11, skin: '#d4a985', hair: '#333', gearCol: '#665', gearCol2: '#443', face: { at: [.2, 0, -.04], r: .075, col: '#e0b898' } }, o)); return T; };
  const at = (T, y0, y1) => T.filter((t) => t.slice(0, 3).every((p) => Math.abs(p[1]) > y0 && Math.abs(p[1]) < y1 && p[2] < .03 && p[2] > -.09)).length;
  const bare = draw({ gear: 'bare' }), cups = draw({ gear: 'bare', earpro: { look: 'muff', colour: '#d1a91e' } }), plug = draw({ gear: 'bare', earpro: { look: 'plug', colour: '#e3843b' } });
  assert.ok(at(cups, .09, .14) > at(bare, .09, .14) + 40, 'cups standing out over his ears');
  assert.ok(cups.some((t) => t.slice(0, 3).every((p) => p[2] > .09)) && cups.length > bare.length + 100, 'and their band over his crown');
  assert.ok(plug.length > bare.length && plug.length < cups.length - 100, 'a plug is a small thing in the ear');
});

test('switched off: open ears', () => {
  const s = battle('coalition', 'federation'), u = men(s, 0)[0];
  HEAR.on = false;
  try { assert.equal(S.earsOf(u, s), null); assert.equal(s.hearFloor(u, 1000), 0); assert.equal(s.hearQuiet(u, 1000), 1); }
  finally { HEAR.on = true; }
});

console.log(pass + ' passed, ' + fail + ' failed');
if (fail) process.exit(1);
