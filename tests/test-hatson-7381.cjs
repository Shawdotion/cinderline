/* Hats on 7.381: a cap, a knitted cap, a scarf and a bush hat sit on the helmet's seat (headgear.ts SOFT HATS), held by
   their band's squeeze, F = 2 pi T. Shape and direction:
   - the fit: each hat's squeeze is 2 pi times its band's tension; a knitted cap's is several times a cap's
   - felled at a run: a cap comes off onto the ground (one of the battle's things there, no armour), his head bare; a knitted
     cap, pulled down over his ears, stays on
   - a bush hat worn on its cord round his neck: the same fall leaves it hanging at his back, still his, never on the ground
   - struck dead where he stands, his head lolled over: the ground keeps a cap while his head turns inside it; a knotted
     scarf turns with his head
   - the kit: snipers wear the bush hat the battle issues them, with no helmet under it; riflemen are not given one
   - switched off: every hat sits as it was issued
   node tests/test-hatson-7381.cjs   (TREE=<dir> for another tree) */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert = require('node:assert/strict'), path = require('node:path'), fs = require('node:fs');
const TREE = path.resolve(process.env.TREE || GAME);
for (const [, f] of fs.readFileSync(path.join(TREE, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require(path.join(TREE, f)); }
const S = CinderSim.Simulation, HG = S.headgearModel;
let pass = 0, fail = 0;
const test = (name, fn) => { try { fn(); pass++; console.log('PASS ' + name); } catch (e) { fail++; console.log('FAIL ' + name + '\n     ' + (e && e.stack || e)); } };

const settings = (army) => ({ mode: 'sandbox', mapSize: 180, squads: 0, environment: 'temperate', districtStyle: 'OPEN FIELDS', power: 0, timeOfDay: 'day', weather: 'CLEAR',
  lighting: 'natural', fires: 'off', drones: 0, armour: 'none', transport: 'none', fireSupport: 'none', factions: [army, army === 'coalition' ? 'militia' : 'coalition'], trees: 'none', season: 5 });
/* a row of eight of the Whistle's riflemen on open ground, each given the hat (and a bush hat's cord as given), three far off */
function row(hat, cord, seed) {
  S.settings = settings('militia');
  const s = new S(seed); s.onSound = () => {}; if (s.setAutoplay) s.setAutoplay(true);
  /* the bed cleared of what stands on it, so every man is placed (a spot the sandbox refuses would leave the row a man short) */
  for (let pass = 0; pass < 4; pass++) for (const q of s.objects.slice()) if (q.hp > 0 && !q.editorRemoved && Math.abs(q.x - 45) < 40 && Math.abs(q.y - 74) < 40) s.sandboxApply({ kind: 'erase', x: q.x, y: q.y });
  const men = [];
  for (let i = 0; i < 8; i++) {
    const had = new Set(s.units);
    s.sandboxApply({ kind: 'RIFLE', x: 45 + (i - 3.5) * 2.4, y: 74, team: 0, rotation: 90, behavior: 'static', stance: 'stand' });
    const u = s.units.find((v) => !had.has(v) && v.team === 0); assert.ok(u, 'a man placed'); u.manual = true; u.roe = 'hold'; u.path = []; u.angle = Math.PI / 2;
    u.armour = u.armour ? Object.assign({}, u.armour, { helmet: null }) : null; u.headgear = hat; u._helmetC = null; u._hatC = null;
    const d = S.hatOf(u, s); if (d && cord) u._strapC = { key: d.key, s: cord };
    men.push(u);
  }
  for (let k = 0; k < 3; k++) s.sandboxApply({ kind: 'RIFLE', x: s.map.w - 10 + k * 1.6, y: s.map.h - 8, team: 1, rotation: 180, behavior: 'static' });
  for (const e of s.units) if (e.team === 1) { e.drillTarget = true; e.manual = true; e.roe = 'hold'; e.path = []; }
  while (s.time < .5) s.step(1 / 30);
  return { s, men };
}
/* felled at a run (bodies.ts reads his speed over the ground) and hit in the chest, or struck dead where he stands */
function fell(B, run) {
  for (const u of B.men) { u.groundSpeed = run ? 3.5 : 0; u.posture = 'stand'; u.lastHit = { region: run ? 'chest' : 'brain' }; B.s.incapacitate(u, true, 'the test'); }
  const t1 = B.s.time + 4; while (B.s.time < t1) B.s.step(1 / 30);
}
const seat = (u) => u.headSeat || { p: 0, r: 0, y: 0, off: null };

test('the fit: a band at tension T squeezes his head with 2 pi T; a knitted cap several times a cap', () => {
  const B = row('cap', null, 1), u = B.men[0];
  for (const g of ['cap', 'beanie', 'scarf', 'boonie']) { u.headgear = g; u._hatC = null; const d = S.hatOf(u, B.s); assert.ok(Math.abs(d.F - 2 * Math.PI * HG.hats[g].T) < 1e-9, g); }
  u.headgear = 'beanie'; u._hatC = null; const fb = S.hatOf(u, B.s).F; u.headgear = 'cap'; u._hatC = null; const fc = S.hatOf(u, B.s).F;
  assert.ok(fb > 5 * fc, 'knitted cap ' + fb.toFixed(1) + ' N, cap ' + fc.toFixed(1) + ' N');
});

test('felled at a run: a cap comes off onto the ground, his head bare; a knitted cap stays on', () => {
  const C = row('cap', null, 3); fell(C, true);
  const off = C.men.filter((u) => seat(u).off === 'ground');
  assert.ok(off.length >= 6, 'caps off: ' + off.length + ' of 8');
  for (const u of off) { const it = seat(u).item; assert.equal(it.kind, 'cap'); assert.equal(it.armour, null, 'a cap is no armour'); assert.ok(C.s.groundItems.includes(it), 'on the ground');
    assert.equal(u.headgear, 'bare'); assert.ok(it.lie === 'rim' || it.lie === 'crown', 'cloth does not stand on its edge: ' + it.lie); assert.ok(Math.hypot(it.x - u.x, it.y - u.y) < 3.5, 'near him'); }
  const K = row('beanie', null, 3); fell(K, true);
  assert.equal(K.men.filter((u) => seat(u).off).length, 0, 'no knitted cap off');
  assert.ok(K.men.every((u) => u.headgear === 'beanie'), 'all still on');
});

test('a bush hat on its cord: the same fall leaves it hanging at his back, still his', () => {
  const B = row('boonie', 'cord', 3); fell(B, true);
  const hung = B.men.filter((u) => seat(u).off === 'cord');
  assert.ok(hung.length >= 6, 'at his back: ' + hung.length + ' of 8');
  assert.ok(hung.every((u) => u.headgear === 'boonie'), 'still his');
  assert.equal((B.s.groundItems || []).filter((it) => it.kind === 'boonie').length, 0, 'none on the ground');
});

test('dropped where he stands, his head lolled: the ground keeps a cap and his head turns in it; a knotted scarf turns with him', () => {
  const C = row('cap', null, 2); fell(C, false);
  const lolled = C.men.filter((u) => u.body && u.body.limbs && Math.abs(u.body.limbs.head || 0) > .2 && !seat(u).off);
  assert.ok(lolled.length >= 2, 'heads lolled: ' + lolled.length);
  for (const u of lolled) assert.ok(Math.abs(seat(u).y || 0) > .15, 'cap turned on his head by ' + ((seat(u).y || 0) * 57.3).toFixed(0) + ' deg');
  const F = row('scarf', null, 2); fell(F, false);
  for (const u of F.men) assert.ok(Math.abs(seat(u).y || 0) < 1e-6, 'the scarf turns with his head');
});

test('the kit: snipers wear the bush hat the battle issues, with no helmet under it; riflemen get none', () => {
  let hats = 0, n = 0;
  for (const seed of [1, 2]) {
    S.settings = settings('coalition');
    const s = new S(seed); s.onSound = () => {};
    for (let i = 0; i < 12; i++) { s.sandboxApply({ kind: 'SNIPER', x: 30 + i * 2, y: 60, team: 0, rotation: 90, behavior: 'static' }); s.sandboxApply({ kind: 'RIFLE', x: 30 + i * 2, y: 66, team: 0, rotation: 90, behavior: 'static' }); }
    for (const u of s.units) {
      if (u.team !== 0) continue;
      if (u.weapon === 'SNIPER') { n++; if (u.headgear === 'boonie') { hats++; assert.ok(!(u.armour && u.armour.helmet), 'no helmet under a bush hat'); } }
      else assert.notEqual(u.headgear, 'boonie', 'a rifleman in a bush hat');
    }
  }
  assert.ok(n >= 12 && hats > n * .2 && hats < n * .8, 'bush hats ' + hats + ' of ' + n + ' snipers');
});

test('switched off: every hat sits as it was issued', () => {
  HG.hatsOn = false;
  try {
    const B = row('cap', null, 3); fell(B, true);
    assert.ok(B.men.every((u) => !u.headSeat && u.headgear === 'cap'), 'all as issued');
  } finally { HG.hatsOn = true; }
});

console.log(pass + ' passed, ' + fail + ' failed');
process.exit(fail ? 1 : 0);
