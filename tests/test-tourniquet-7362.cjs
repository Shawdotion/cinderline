/* The tourniquet 7.362: a casualty who comes into the battle already treated has his wounds as a medic's care leaves
   them (medical.ts treatedForward), by the battle's own care and nothing else. Shape and direction:
   - thighs with an artery open, treated forward: a tourniquet on every one, and two minutes on nobody is dead and they
     have their blood; the same wounds left as they were made bleed, and men die of them
   - a belly with an artery open is packed, not stopped: the share a medic's packing holds, and he outlasts the same
     wound left undressed
   - the bleeding inside a break is no dressing's and is left to the splint; the field's casualty by air is made with
     this care
   node tests/test-tourniquet-7362.cjs */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert = require('node:assert/strict'), fs = require('node:fs'), path = require('node:path');
const TREE = path.resolve(process.env.TREE || GAME);
for (const [, f] of fs.readFileSync(path.join(TREE, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require(path.join(TREE, f)); }
const S = CinderSim.Simulation, M = S.medicalModel, dt = 1 / 30;
let n = 0;
function test(name, f) { f(); console.log('ok   ' + name); n++; }
function yard() {
  S.settings = { mode: 'sandbox', environment: 'barren', weather: 'CLEAR', timeOfDay: 'day', season: 'spring', atlas: false, squads: 2, mapSize: 400, drones: 0 };
  const s = new S(741);
  for (const w of s.units) { w.alive = false; w.editorRemoved = true; w.withdrawnOff = true; w.path = []; }
  return s;
}
/* the wound a dressing can reach: not the bleeding inside a break (injuries.ts), which only a splint holds */
const open = (u) => (u.wounds || []).find((w) => !w.internal) || null;
/* a row of men, 16 m apart so that nobody is anybody's helper, each with one wound of a named vessel; `treat`: treated
   forward as the field's casualty by air is, else left as the wound was made; then a stretcher case, as he is */
function row(s, count, y, region, severity, vessel, treat) {
  const men = [];
  for (let i = 0; i < count; i++) {
    s.sandboxApply({ kind: 'RIFLE', x: 40 + i * 16, y, team: 0, count: 1, stance: 'stand', behavior: 'hold', rotation: 90 });
    const u = s.units.filter((w) => w.alive && !w.editorRemoved).pop();
    u.manual = true; u.roe = 'hold';
    s.addWound(u, region, severity, 'test');
    const w = open(u);
    w.vessel = vessel; w.bleed = M.bleed.rate[vessel] * Math.max(.15, severity); w.control = 0; s.refreshBleeding(u);
    men.push(u);
  }
  for (const u of men) { if (treat) s.treatedForward(u); if (!u.dead && !u.incapacitated) s.incapacitate(u, false, 'a stretcher case'); }
  return men;
}
/* run for secs; when each of these men died (null: alive at the end) */
function follow(s, men, secs) {
  const died = men.map(() => null);
  for (let i = 0; i < secs * 30; i++) {
    s.step(dt); if (s.result) { s.result = null; s.endReason = null; }
    men.forEach((u, k) => { if (u.dead && died[k] == null) died[k] = s.time; });
  }
  return died;
}
const mean = (a) => a.reduce((x, y) => x + y, 0) / a.length;

test('thighs with an artery open: a tourniquet on every one treated forward, and they keep their blood; left as made, men die', () => {
  const s = yard(), left = row(s, 10, 60, 'legs', .8, 'arterial', false), treated = row(s, 10, 200, 'legs', .8, 'arterial', true);
  const on = treated.filter((u) => open(u).control >= 1 && open(u).bleed === 0 && open(u).careTier === 'tourniquet').length;
  assert.ok(on >= 9, 'a tourniquet holds on ' + on + ' of 10 (one that slips is put on again)');
  const t0 = s.time, dL = follow(s, left.concat(treated), 120), deadLeft = dL.slice(0, 10).filter((d) => d != null).length, deadTreated = dL.slice(10).filter((d) => d != null).length;
  const bL = mean(left.map((u) => u.dead ? 0 : u.vitals.blood)), bT = mean(treated.map((u) => u.dead ? 0 : u.vitals.blood));
  console.log('  two minutes on: left as made ' + deadLeft + ' of 10 dead, ' + bL.toFixed(2) + ' of their blood left on average (a dead man counted as none); treated forward ' + deadTreated + ' dead, ' + bT.toFixed(2));
  assert.equal(deadTreated, 0, 'nobody with a tourniquet on is dead in two minutes');
  assert.ok(deadLeft >= 2, 'left as they were made, men die of it: ' + deadLeft);
  assert.ok(bT > bL + .2 && bT > .85, 'and the treated have their blood: ' + bT.toFixed(2) + ' against ' + bL.toFixed(2));
  assert.ok(s.time - t0 > 119);
});

test('a belly with an artery open is packed, not stopped: a medic\'s share of it held, and he outlasts the wound left undressed', () => {
  const s = yard(), left = row(s, 8, 60, 'abdomen', .55, 'arterial', false), treated = row(s, 8, 200, 'abdomen', .55, 'arterial', true);
  for (const u of treated) {
    const w = open(u);
    assert.equal(w.careTier, 'medic'); assert.equal(w.control, M.care.medic.control);
    assert.ok(w.bleed > 0, 'it still bleeds');
  }
  /* the open wounds' own bleeding, before either has lost any pressure: the share packing leaves */
  const rate = (u) => open(u).bleed * (1 - open(u).control);
  const share = mean(treated.map(rate)) / mean(left.map(rate));
  assert.ok(Math.abs(share - (1 - M.care.medic.control)) < .02, 'packed, it bleeds ' + share.toFixed(2) + ' of what it did');
  const d = follow(s, left.concat(treated), 600), life = (x) => x == null ? 600 : x;
  const tL = mean(d.slice(0, 8).map(life)), tT = mean(d.slice(8).map(life));
  console.log('  the wound left undressed: dead after ' + tL.toFixed(0) + ' s on average; packed: ' + tT.toFixed(0) + ' s (600: alive at ten minutes)');
  assert.ok(tT > tL * 1.5, 'packed he lasts longer: ' + tT.toFixed(0) + ' s against ' + tL.toFixed(0));
});

test('the bleeding inside a break is left to the splint; the field\'s casualty by air is made with this care', () => {
  const s = yard();
  /* mines until one breaks a bone and bleeds inside it (injuries.ts) */
  let inner = null;
  for (let i = 0; i < 40 && !inner; i++) {
    const u = row(s, 1, 60 + i * 8, 'legs', .7, 'venous', true)[0];
    inner = (u.wounds || []).find((w) => w.internal && w.bleed > 0) ? u : null;
  }
  if (inner) {
    const w = inner.wounds.find((x) => x.internal);
    assert.ok(!(w.control > 0) && !w.careTier, 'no dressing or tourniquet is put on the bleeding inside a break');
    assert.ok(open(inner).control >= .45, 'and the open wound over it is dressed');
  }
  assert.ok(inner || !S.injuryModel, 'a mine in forty broke a bone');
  const air = fs.readFileSync(path.join(TREE, 'airbase.js'), 'utf8');
  assert.ok(/sim\.treatedForward\(u\)/.test(air), 'the casualty by air is treated forward when he is put aboard');
  assert.ok(!/u\.vitals\.bleed = 0/.test(air), 'and his bleeding is no longer set to nought by hand');
});
console.log(n + ' passed');
