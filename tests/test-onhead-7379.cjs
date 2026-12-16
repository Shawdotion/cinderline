/* On his head 7.379: a helmet is a body on his head (headgear.ts), held by its strap as he wears it, moved by his fall, a
   round or a blast, drawn and struck where it sits. Shape and direction:
   - done up (the Compact's four points): a man felled at a run keeps it on, never turned past its strap's slack
   - undone: the same fall takes it off his head, and it lies on the ground near him as one of the battle's things there,
     his head bare and the helmet no longer his armour
   - two points: pitched on his face it goes over the back of his head and hangs at his throat; never onto the ground
   - a round glancing off the brim of one worn undone knocks it off, and he takes it up and puts it on again when nothing
     presses him (an act of his hands)
   - switched off: every helmet sits as it was issued
   node tests/test-onhead-7379.cjs   (TREE=<dir> for another tree) */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert = require('node:assert/strict'), path = require('node:path'), fs = require('node:fs');
const TREE = path.resolve(process.env.TREE || GAME);
for (const [, f] of fs.readFileSync(path.join(TREE, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require(path.join(TREE, f)); }
const S = CinderSim.Simulation, HG = S.headgearModel;
let pass = 0, fail = 0;
const test = (name, fn) => { try { fn(); pass++; console.log('PASS ' + name); } catch (e) { fail++; console.log('FAIL ' + name + '\n     ' + (e && e.stack || e)); } };
const D5 = 5.5 * Math.PI / 180;

/* a sandbox with a row of riflemen of one army on open ground, each wearing his strap as given, and three far off */
function row(army, straps, seed) {
  S.settings = { mode: 'sandbox', mapSize: 180, squads: 0, environment: 'temperate', districtStyle: 'OPEN FIELDS', power: 0, timeOfDay: 'day', weather: 'CLEAR',
    lighting: 'natural', fires: 'off', drones: 0, armour: 'none', transport: 'none', fireSupport: 'none', factions: [army, army === 'coalition' ? 'militia' : 'coalition'], trees: 'none', season: 5 };
  const s = new S(seed); s.onSound = () => {}; if (s.setAutoplay) s.setAutoplay(true);
  /* the bed cleared of what stands on it, so every man is placed (a spot the sandbox refuses would leave the row a man short) */
  for (let pass = 0; pass < 4; pass++) for (const q of s.objects.slice()) if (q.hp > 0 && !q.editorRemoved && Math.abs(q.x - 45) < 40 && Math.abs(q.y - 74) < 40) s.sandboxApply({ kind: 'erase', x: q.x, y: q.y });
  const X = 45, Y = 74, men = [];
  straps.forEach((sp, i) => {
    const x = X + (i - (straps.length - 1) / 2) * 2.4;
    const had = new Set(s.units);
    s.sandboxApply({ kind: 'RIFLE', x, y: Y, team: 0, rotation: 90, behavior: 'static', stance: 'stand' });
    const u = s.units.find((v) => !had.has(v) && v.team === 0); assert.ok(u, 'a man placed');
    u.manual = true; u.roe = 'hold'; u.path = []; u.angle = Math.PI / 2;
    if (!(u.armour && u.armour.helmet)) { u.armour = Object.assign({}, u.armour || {}, { helmet: { limit: 900, cover: .55 } }); u.headgear = 'helmet'; u._helmetC = null; }
    const d = S.helmetOf(u, s); u._strapC = { key: d.key, s: sp };
    men.push(u);
  });
  for (let k = 0; k < 3; k++) s.sandboxApply({ kind: 'RIFLE', x: s.map.w - 10 + k * 1.6, y: s.map.h - 8, team: 1, rotation: 180, behavior: 'static' });
  for (const e of s.units) if (e.team === 1) { e.drillTarget = true; e.manual = true; e.roe = 'hold'; e.path = []; }
  const until = (t) => { while (s.time < t && !s.result) s.step(1 / 30); };
  until(s.time + .5);
  return { s, men, until };
}
/* felled at a run (bodies.ts reads his speed over the ground), hit in the chest, then the battle until they lie still */
function fell(B) {
  for (const u of B.men) { u.groundSpeed = 3.5; u.posture = 'stand'; u.lastHit = { region: 'chest' }; B.s.incapacitate(u, true, 'the test'); }
  B.until(B.s.time + 4);
}
const seat = (u) => u.headSeat || { p: 0, r: 0, y: 0, off: null };
const turned = (st) => Math.max(Math.abs(st.p || 0), Math.abs(st.r || 0), Math.abs(st.y || 0));

test('done up: felled at a run, it stays on, never turned past its strap\'s slack', () => {
  const B = row('coalition', Array(8).fill('4pt'), 13); fell(B);
  for (const u of B.men) { const st = seat(u); assert.ok(u.body && u.body.settled, 'down and still'); assert.equal(st.off, null, 'still on his head'); assert.ok(turned(st) <= D5, 'within 5 deg: ' + (turned(st) * 57.3).toFixed(1)); }
  assert.ok(B.men.some((u) => turned(seat(u)) > .02), 'it does move on him a little');
});

test('undone: the same fall takes it off, onto the ground beside him, his head bare', () => {
  const B = row('militia', Array(8).fill('undone'), 13); fell(B);
  const off = B.men.filter((u) => seat(u).off === 'ground');
  assert.ok(off.length >= 6, 'off most of them: ' + off.length + ' of 8');
  for (const u of off) {
    const it = seat(u).item; assert.ok(it && B.s.groundItems.includes(it) && it.drawnBy === 'headgear' && it.kind === 'helmet', 'one of the things on the ground');
    const r = Math.hypot(it.x - u.x, it.y - u.y); assert.ok(r > .1 && r < 3.5, 'near him: ' + r.toFixed(2) + ' m');
    assert.ok(['rim', 'crown', 'side'].includes(it.lie), 'lying some way up');
    assert.ok(!(u.armour && u.armour.helmet) && u.headgear === 'bare' && !S.helmetOf(u, B.s), 'not his armour now, his head bare');
  }
});

test('two points: pitched on his face it goes over the back and hangs at his throat, never onto the ground', () => {
  const B = row('militia', Array(8).fill('2pt'), 13); fell(B);
  const face = B.men.filter((u) => u.body.settle === 'face');
  assert.ok(face.length >= 2, 'some on their faces');
  assert.ok(face.every((u) => seat(u).off === 'strap'), 'hanging by the strap: ' + face.map((u) => seat(u).off || 'on').join(' '));
  assert.ok(B.men.every((u) => seat(u).off !== 'ground'), 'none on the ground');
});

test('a round off the brim knocks an undone one off, and he takes it up and puts it on again', () => {
  const B = row('militia', ['undone'], 21), u = B.men[0];
  /* his hands free first (a man at the start of a battle may be on the radio: it is his hands' act, and nothing else
     starts until it ends) */
  for (let t = 0; t < 40 && u.hands; t += .5) B.until(B.s.time + .5);
  assert.ok(!u.hands, 'his hands free');
  const n0 = HG.stats.takenUp;
  /* a pistol round going the way he faces, back to front over his brow, stopped by the shell where it glanced */
  S.helmetStruck(B.s, u, { vx: 0, vy: -360, vz: 0, energy: 480 }, [.085, 0, .1], true);
  const st = seat(u); assert.equal(st.off, 'ground', 'knocked off');
  const r = Math.hypot(st.item.x - u.x, st.item.y - u.y); assert.ok(r <= HG.reach, 'within his reach: ' + r.toFixed(2) + ' m');
  let back = null;
  for (let t = 0; t < 12 && back == null; t += .5) { u.suppression = 0; B.until(B.s.time + .5); if (!seat(u).off) back = t; }
  assert.ok(back != null, 'back on his head');
  assert.ok(back >= 1, 'not at once: his hands took ' + back + ' s');
  assert.equal(HG.stats.takenUp, n0 + 1, 'taken up once');
  assert.ok(S.helmetOf(u, B.s) && u.armour.helmet, 'his armour again');
  assert.ok(!B.s.groundItems.includes(st.item), 'not on the ground');
});

test('switched off: every helmet sits as it was issued', () => {
  HG.on = false;
  try {
    const B = row('militia', Array(8).fill('undone'), 13); fell(B);
    for (const u of B.men) assert.ok(!u.headSeat || (!u.headSeat.off && turned(u.headSeat) === 0), 'as issued');
    assert.ok(B.men.every((u) => S.helmetOf(u, B.s)), 'every one still on');
  } finally { HG.on = true; }
});

console.log(pass + ' passed, ' + fail + ' failed');
process.exit(fail ? 1 : 0);
