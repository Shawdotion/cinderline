/* The kick 7.37.4: a gun's recoil is the battle's, run out by its recuperator; its blast puts smoke and the dust the
   ground gives into the battle's air; its cases leave its own port at their own length. Shape and direction, on a
   Basilisk and a Kestrel in the sandbox, firing over flat ground:
   - the stroke is the shot's: fully back (0.34 m) as the brake stops it, a tenth of a metre out at 0.6 s, home by 1.5 s;
     the hull is given the shot's momentum, J, exactly, and rocks back more than half a degree
   - the blast's smoke is the charge's (32 m2 for 8.1 kg), and its dust is the ground's: dry earth more than a damp road,
     snow white
   - a 30 mm case is 17.3 cm and leaves the turret's side, landing clear of the hull; a coax's stays in
   node tests/test-kick-7374.cjs */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert = require('node:assert/strict'), path = require('node:path'), fs = require('node:fs');
for (const [, f] of fs.readFileSync(path.join(GAME, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)) {
  if (f === 'portraits.js') break;
  require(path.join(GAME, f));
}
const S = CinderSim.Simulation, GL = S.gunLayModel;
let n = 0;
function test(name, f) { f(); console.log('PASS ' + name); n++; }

/* a sandbox battle: one vehicle of `kind` at (55, 124) facing east, a hulk 110 m off; `biome` sets the day's ground */
function range(kind, biome, seed) {
  S.settings = { mode: 'sandbox', mapSize: 180, squads: 0, biome, environment: 'temperate', timeOfDay: 'day', weather: 'CLEAR', fires: 'off',
    drones: 0, armour: 'none', transport: 'none', fireSupport: 'none' };
  const s = new S(seed || 7); s.setAutoplay(true);
  for (let pass = 0; pass < 4; pass++) for (const o of s.objects.slice()) if (o.hp > 0 && !o.editorRemoved && Math.abs(o.y - 124) < 15 && o.x > 30 && o.x < 175) s.sandboxApply({ kind: 'erase', x: o.x, y: o.y });
  s.sandboxApply({ kind, x: 55, y: 124, team: 0, rotation: 0, behavior: 'hold' });
  s.sandboxApply({ kind: 'armor', x: 165, y: 124, team: 1, rotation: 180, behavior: 'hold' });
  const v = s.vehicles[0], e = s.vehicles[1];
  e.fireHold = 1e9; e.rounds = 0; e.reserveRounds = 0; if (e.ammo) for (const k in e.ammo) e.ammo[k] = 0;
  return { s, v, e };
}
/* hold the trigger until a round leaves (the battle lays the gun); returns the battle time it left */
function fire(R, dt) {
  const { s, v, e } = R;
  while (s.time < 25) {
    if (s.time > 3) {
      if (v.rounds < 1) { v.rounds = 1; v.reloadUntil = 0; }
      v.cooldown = Math.min(v.cooldown || 0, 0); v.turretAngle = Math.atan2(e.y - v.y, e.x - v.x);
      const k = s.stats.shots; s.shoot(v, e);
      if (s.stats.shots > k) return s.time;
    }
    s.step(dt || 1 / 30);
  }
  throw new Error('never fired');
}
const pitch = (v) => { const [x, y, z, w] = v.chq; return Math.asin(-2 * (x * z - w * y)) * 180 / Math.PI; };

const T = range('tank', 'summer');
const t0 = fire(T, 1 / 120);
const K = T.v.gunKick;
test('the stroke is the shot\'s: back 0.34 m as the brake stops it, run out by the recuperator', () => {
  assert.ok(K && Math.abs(K.s - 0.34) < 1e-9, 'a Basilisk\'s stroke');
  assert.ok(Math.abs(GL.stroke(T.v, K.t + K.T) - 0.34) < 1e-6, 'fully back at T');
  assert.ok(K.T > 0.05 && K.T < 0.12, 'stopped in about a twelfth of a second: ' + K.T);
  const at = (s) => GL.stroke(T.v, K.t + K.T + s);
  assert.ok(at(0.5) > 0.05 && at(0.5) < 0.15, 'a tenth of a metre out half a second on: ' + at(0.5));
  assert.ok(at(1.5) < 0.005, 'home by a second and a half: ' + at(1.5));
  /* what the cradle gives the hull, summed as the chassis sums it: the parts' momentum lost to it, J */
  let imp = 0; const h = 1 / 240;
  for (let c = 0; c < K.T + 12 / K.w; c += h) imp += K.mr * (GL.speedAt(K, c) - GL.speedAt(K, c + h));
  /* (the sum telescopes to m_r (v(0) - v(end)): all of J but the last ten-thousandth still running out when it stops) */
  assert.ok(Math.abs(imp - K.vr * K.mr) < 1e-3 * imp, 'J given to the hull: ' + imp.toFixed(0) + ' against ' + (K.vr * K.mr).toFixed(0));
});
test('the hull rocks back on its springs', () => {
  const p0 = pitch(T.v);
  let most = 0;
  while (T.s.time < t0 + 1.5) { T.s.step(1 / 60); most = Math.max(most, Math.abs(pitch(T.v) - p0)); }
  assert.ok(most > 0.5 && most < 4, 'rocked ' + most.toFixed(2) + ' degrees');
});
test('the blast\'s smoke is the charge\'s; its dust the ground\'s', () => {
  const F = CinderSmokeField;
  const air = (biome) => {
    const R = range('tank', biome), t = fire(R, 1 / 30);
    while (R.s.time < t + 0.45) R.s.step(1 / 30);
    let smoke = 0, dust = 0;
    /* (what is in the air within 20 m of the gun: not what the round did to its target, 110 m off) */
    F.eachBlock(R.s.smokeField, 1, (x, y, l, sm, du) => { if (Math.hypot(x - R.v.x, y - R.v.y) > 20) return; const hgt = [0.8, 1.4, 5.8][l]; smoke += sm * hgt; dust += du * hgt; });
    return { smoke, dust, m: R.v.gunKick.m, R };
  };
  const arid = air('arid'), thaw = air('thaw'), winter = air('winter');
  /* (the field keeps a dust's fine fifth with the smoke, as it never settles: over the thaw's wet ground, where next to no
     dust rises, what is in the air is the charge's smoke) */
  const wet = thaw.smoke + thaw.dust, dry = arid.smoke + arid.dust;
  assert.ok(wet > 27 && wet < 38, 'a 120 mm\'s 8.1 kg makes some 32 m2 of smoke: ' + wet.toFixed(1));
  assert.ok(dry > wet + 25 && arid.dust > 8 * thaw.dust, 'dry ground lifts far more than wet: ' + dry.toFixed(1) + ' in the air against ' + wet.toFixed(1));
  assert.ok(winter.m.snow && !arid.m.snow, 'snow lifts as snow');
  assert.ok(arid.m.R > 9 && arid.m.R < 12, 'the blast reaches some ten metres over the ground: ' + arid.m.R.toFixed(2));
});
test('a 30 mm case is 17.3 cm and leaves the turret\'s side; a coax keeps its own', () => {
  const R = range('armor', 'summer');
  fire(R, 1 / 30);
  const { s, v } = R;
  for (let i = 0; i < 60; i++) s.step(1 / 30);
  const C = s.casings || [];
  assert.ok(C.length >= 1, 'a case');
  const a = v.angle || 0;
  for (const c of C) {
    assert.ok(Math.abs(c.size - 0.173) < 1e-9, 'the 30 x 173 mm case: ' + c.size);
    const lx = (c.x - v.x) * Math.cos(a) + (c.y - v.y) * Math.sin(a), ly = -(c.x - v.x) * Math.sin(a) + (c.y - v.y) * Math.cos(a);
    assert.ok(Math.abs(ly) > v.d / 2 || Math.abs(lx) > v.w / 2, 'clear of the hull: ' + lx.toFixed(2) + ', ' + ly.toFixed(2));
    /* (its crew may have fired again since: a case older than a second and a half is down) */
    if (s.time - c.born > 1.5) assert.ok(c.rest, 'at rest on the ground');
  }
  const coax = (v.mounts || []).find((m) => m.kind === 'coax');
  assert.ok(coax && s.ejectCase(coax, s.weaponSpec(coax)) === null, 'the coax\'s case goes into its bag');
});
console.log(n + ' passed');
