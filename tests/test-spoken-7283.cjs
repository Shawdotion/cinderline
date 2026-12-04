/* Spoken 7.283 (built as 7.279 and after): the voices of the battle's men, and what they say when it goes wrong. Shape
   and direction:
   - used to it (startle.js): a far burst heard again and again stops startling him while a close one still does; men
     differ, by name, some twice as jumpy as others; a trained man less than a recruit
   - oaths (oaths.js): a stoppage in a firefight drives him further than his fear alone; a man of few oaths needs more to
     say one; with his rifle stopped under fire the most ready man says something, and it is heard as a call
   - his tongue (voice-tongue.js): a Russian swears in Russian, a Dane in Danish, an American in English; a long oath is
     never said over; a mate's name in Cyrillic, stressed where such names are; on the net no oaths short of his rung,
     more the further past it he is
   - his tract (voice-model.js, voice-live.js): a man's own over his voice's (kokoro-ru's small man made an average man's
     by 1.15); the decoder's frames keep the line's length; stretched, every frequency comes down by the stretch; taller
     men's tracts longer, on average
   node tests/test-spoken-7283.cjs   (TREE=<dir> for another tree) */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert = require('node:assert/strict'), path = require('node:path'), fs = require('node:fs');
const TREE = path.resolve(process.env.TREE || GAME);
for (const [, f] of fs.readFileSync(path.join(TREE, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require(path.join(TREE, f)); }
for (const f of ['voice-tongue.js', 'voice-g2p.js', 'voice-model.js', 'voice-live.js']) require(path.join(TREE, f));
const S = CinderSim.Simulation, P = S.prototype, CS = CinderStartle, VT = CinderVoiceTongue, VM = CinderVoiceModel, VL = CinderVoiceLive;
const tests = []; const test = (n, f) => tests.push([n, f]);

S.settings = { mode: 'battle', mapSize: 240, biome: 'summer', seed: 3 };
const sim = new S(3);
const men = sim.units.filter((u) => u.alive && !u.vehicle && !u.mech && !u.zombie);
const man = men[0];
for (const u of sim.units) if (u !== man && Math.hypot(u.x - man.x, u.y - man.y) < 150) u.x += 400;
function fresh(u) { u.startle = null; u._stH = 0; u._stHt = 0; u._blinkFrom = 0; u._blinkUntil = 0; u.suppression = 0; u._stG = 1; u._stB = 0; u._stX = 0; u._stXt = 0; }
function burstAt(u, kPa, k, b) {
  const at = (r) => { const x = u.x + Math.cos(b) * r, y = u.y + Math.sin(b) * r; return { x, y, z: (sim.heightAt(x, y) || 0) + .4, blastScale: k, fragments: 0, owner: null, team: -1 }; };
  let lo = 1, hi = 3000;
  for (let i = 0; i < 40; i++) { const mid = (lo + hi) / 2; if (sim.blastEffectOn(u, at(mid), false).overpressure > kPa) lo = mid; else hi = mid; }
  return at((lo + hi) / 2);
}
const flinch = (u, kPa) => { u.startle = null; sim.blast(burstAt(u, kPa, 2.4, 1)); return u.startle ? u.startle.s : 0; };

test('used to it: the far burst heard again and again stops startling him; a close one still does', () => {
  const CMo = S.craterModel, wasOn = CMo && CMo.on; if (CMo) CMo.on = false;
  try {
    fresh(man); const first = flinch(man, .4); let last = first, n = 0;
    for (; n < 12 && last > 0; n++) { for (let i = 0; i < 30; i++) sim.step(.1); man.suppression = 0; last = flinch(man, .4); }
    assert.ok(first > 0 && last === 0, 'a far burst: ' + first.toFixed(2) + ' the first time, nothing after ' + n + ' more');
    man.suppression = 0;
    const close = flinch(man, 6);
    assert.ok(close > .3, 'a close one still: ' + close.toFixed(2));
  } finally { if (CMo) CMo.on = wasOn; }
});
test('men differ by name: some twice as jumpy as others; a trained man less than a recruit', () => {
  const g = men.slice(0, 200).map((u) => CS.sensOf(sim, u)).sort((a, b) => a - b), q = (k) => g[Math.floor(k * (g.length - 1))];
  assert.ok(q(.9) / q(.1) > 2 && q(.5) > .8 && q(.5) < 1.25, 'sensitivity 10th ' + q(.1).toFixed(2) + ', median ' + q(.5).toFixed(2) + ', 90th ' + q(.9).toFixed(2));
  const u = men[1], p = u.person || sim.ensurePerson(u), was = p.training;
  p.training = .9; u._stB = undefined; const trained = CS.taughtOf(sim, u);
  p.training = .1; u._stB = undefined; const recruit = CS.taughtOf(sim, u);
  p.training = was; u._stB = undefined;
  assert.ok(trained > recruit + .3, 'used to it by training: trained ' + trained.toFixed(2) + ', recruit ' + recruit.toFixed(2));
});
test('oaths: a stoppage in a firefight drives him past his fear alone; a man of few oaths needs more', () => {
  const u = men[2]; u.suppression = .5; u.seen = [];
  const fear = sim.oathDrive(u, 'net'), jam = sim.oathDrive(u, 'jam');
  u.seen = [men[3].id]; const fighting = sim.oathDrive(u, 'jam'); u.seen = [];
  assert.ok(jam > fear && fighting > jam, 'drive: fear ' + fear.toFixed(2) + ', a stoppage ' + jam.toFixed(2) + ', in a firefight ' + fighting.toFixed(2));
  const by = men.slice(0, 120).map((v) => [sim.oathReserve(v), sim.oathRung(v)]).sort((a, b) => a[0] - b[0]);
  const lo = by.slice(0, 20).reduce((a, x) => a + x[1], 0) / 20, hi = by.slice(-20).reduce((a, x) => a + x[1], 0) / 20;
  assert.ok(hi > lo * 1.3, 'his rung: men of most oaths ' + lo.toFixed(2) + ', of fewest ' + hi.toFixed(2));
});
test('his rifle stopped under fire, the readiest man says something, and it is a call his mates can hear', () => {
  const u = men.slice(0, 120).sort((a, b) => sim.oathRung(a) - sim.oathRung(b))[0];
  const said = []; const was = sim.cqbCall;
  sim.cqbCall = function (who, text, opts) { const c = was.call(this, who, text, opts); if (who === u) said.push({ text, opts, c }); return c; };
  try {
    u.suppression = .95; u.pinned = true; u.seen = [men[3].id]; u.stoppage = { since: sim.time, kind: 'jam' }; u._oath = null;
    for (let i = 0; i < 5 && !said.length; i++) sim.oathLook();
  } finally { sim.cqbCall = was; u.stoppage = null; u.suppression = 0; u.pinned = false; u.seen = []; }
  assert.ok(said.length > 0 && said[0].opts.oath && said[0].opts.oath.kind === 'jam', 'said: ' + JSON.stringify(said.map((x) => x.text)));
  assert.ok(['shouted', 'loud'].includes(said[0].opts.effort), 'aloud: ' + said[0].opts.effort);
});
test('his tongue: a Russian swears in Russian, a Dane in Danish, an American in English; a long oath is never said over', () => {
  const ru = VT.of({ name: 'Pavel Sokolov', people: 'slavic' }, 'federation', 'Pavel Sokolov'), da = VT.of({ name: 'Mads Nielsen', coast: 'Klitmark' }, 'compact', 'Mads Nielsen'),
    us = VT.of({ name: 'Tyler Reed' }, 'coalition', 'Tyler Reed');
  for (let k = 1; k <= 40; k++) {
    const r = VT.oaths(ru, { kind: 'jam', n: 5, k }, 'Pavel Sokolov'), d = VT.oaths(da, { kind: 'pinned', n: 5, k }, 'Mads Nielsen'), a = VT.oaths(us, { kind: 'startle', n: 5, k }, 'Tyler Reed');
    assert.ok(/[А-Яа-яЁё]/.test(r) && !/[A-Za-z]/.test(r), 'Russian: ' + r);
    assert.ok(/\{[^|]+\|[^}]+\}/.test(d), 'Danish, said as written: ' + d);
    assert.ok(/^[A-Za-z',.! ]+$/.test(a), 'English: ' + a);
    for (const s of [r, d, a]) for (const [, w1, w2] of s.matchAll(/([^!.,]+), ([^!.,]+)/g)) if (w1.trim().toLowerCase() === w2.trim().toLowerCase()) assert.ok(!/\s/.test(w1.trim().replace(/\|[^}]*\}/, '')), 'a long one said over: ' + s);
  }
});
test("a mate's name in Cyrillic, stressed where such names are; on the net more oaths the further past his rung", () => {
  const ru = VT.of({ name: 'Pavel Sokolov', people: 'slavic' }, 'federation', 'Pavel Sokolov');
  assert.match(VT.hey(ru, 'Kravchenko', 'Pavel Sokolov'), /^(Эй|Сл\+ышь), Кравч\+енко!$/);
  assert.match(VT.hey(ru, 'Orlov', 'Pavel Sokolov'), /Орл\+ов!$/);
  const line = VT.say('UTYOS ONE, THIS IS KEDR TWO, CONTACT. ENEMY INFANTRY, GRID ZERO SIX ZERO FOUR, RANGE TWO FIVE ZERO METRES. OVER.', ru).text;
  const count = (x) => { let n = 0; for (let k = 0; k < 100; k++) n += (VT.pepper(ru, line, x, 'Pavel Sokolov', k, false).match(/бл\+ядь|с\+ука|нах\+уй|пизд\+ец|хуйн\+я|ёб/gi) || []).length; return n / 100; };
  const below = count(-.2), at = count(.1), past = count(1.2);
  assert.ok(below === 0 && at > 0 && past > at * 1.5, 'oaths a line: short of his rung ' + below + ', at it ' + at + ', far past ' + past);
});
test("his tract: his own over his voice's; the line keeps its length; stretched, every frequency comes down by the stretch", () => {
  const T = VM.K.tract, was = T.on;
  T.on = true;
  assert.ok(Math.abs(VM.tractOf({ tract: 1, timbre: [['dima', 1]] }) - 1 / T.bases.dima) < 1e-9, 'an average man on kokoro-ru\'s');
  assert.equal(VM.tractOf({ tract: 1.4, timbre: [['dima', 1]] }), T.hi, 'held to its bounds');
  T.on = false; assert.equal(VM.tractOf({ tract: 1.1, timbre: [['am_adam', 1]] }), 1, 'switched off'); T.on = was;
  const { shrink, stretch } = VM._test, pd0 = Int32Array.from({ length: 60 }, (_, i) => 1 + (i * 7) % 9), sum0 = pd0.reduce((a, b) => a + b, 0);
  const pd = shrink(pd0, 1.17), sum = pd.reduce((a, b) => a + b, 0);
  assert.ok(Math.abs(sum - Math.round(sum0 / 1.17)) <= 1 && Math.min(...pd) >= 1, 'frames ' + sum0 + ' -> ' + sum);
  const y = Float32Array.from({ length: 24000 }, (_, i) => Math.sin(2 * Math.PI * 300 * i / 24000)), z = stretch(y, 1.17);
  const cross = (a) => { let n = 0; for (let i = 1; i < a.length; i++) if ((a[i - 1] < 0) !== (a[i] < 0)) n++; return n / a.length * 24000 / 2; };
  assert.equal(z.length, Math.round(24000 * 1.17));
  assert.ok(Math.abs(cross(z) - 300 / 1.17) < 3, '300 Hz stretched 1.17: ' + cross(z).toFixed(1) + ' Hz');
});
test('taller men have longer tracts, on average, and men differ beside that', () => {
  const at = (h) => { const v = []; for (let i = 0; i < 300; i++) v.push(VL.voiceOf('man ' + i, { stature: h }).tract); return v; };
  const mean = (v) => v.reduce((a, b) => a + b, 0) / v.length, sd = (v) => Math.sqrt(mean(v.map((x) => (x - mean(v)) ** 2)));
  const short = at(1.62), tall = at(1.94);
  assert.ok(mean(tall) > mean(short) * 1.04 && sd(short) > .03, 'short ' + mean(short).toFixed(3) + ' +- ' + sd(short).toFixed(3) + ', tall ' + mean(tall).toFixed(3));
});

let failed = 0;
for (const [n, f] of tests) { try { f(); console.log('ok   ' + n); } catch (e) { failed++; console.log('FAIL ' + n + '\n     ' + String(e && e.message || e).split('\n')[0]); } }
console.log(failed ? failed + ' of ' + tests.length + ' failed' : 'all ' + tests.length + ' pass');
process.exit(failed ? 1 : 0);
