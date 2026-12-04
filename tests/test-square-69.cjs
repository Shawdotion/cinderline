/* Square 7.69: three things that must not change when only the telling of them does.
   - A round is in one place at a time: a fill from a box moves what the box has or what the man has room for, the
     lesser, and the box loses exactly that (ammunition.js resupplyAt, S.stockModel).
   - A man and the round at him turned together meet the same way at any facing (wounds.js bodyVolumes, turned boxes).
   - A round's crack on a man is the same however its flight is cut into pieces (ballistics.js crackPass).
   Shape and direction only. node tests/test-square-69.cjs */
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert = require('node:assert/strict'), fs = require('node:fs');
for (const [, f] of fs.readFileSync(GAME + '/index.html', 'utf8').matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require('../game/' + f); }
const C = globalThis.CinderSim, S = C.Simulation;
let n = 0; const test = (name, fn) => { fn(); console.log('PASS ' + name); n++; };
const fresh = mode => { S.settings = { mode: mode || 'battle', mapSize: 180, environment: 'winter' }; return new S(404); };
const pouch = u => u.magazines.reduce((t, m) => t + m.rounds, 0);
const rifleman = sim => sim.units.find(x => x.alive && x.weapon === 'RIFLE');

test('a box gives what it has and loses what it gives', () => {
  const sim = fresh(), u = rifleman(sim), size = sim.magazineSize(u);
  u.magazines = []; sim.syncReserve(u);
  const low = { x: u.x, y: u.y, team: u.team, rounds: 5, fixture: 'ammo', w: 1.4, d: 1.4, h: .7, hp: 60, maxHp: 60 };
  sim.kitStepEnd(u, { arg: { point: low } }, { fx: 'crate' });
  assert.equal(pouch(u) + low.rounds, 5, 'a cache of 5 rounds put ' + pouch(u) + ' in his pouches');
  u.magazines = []; for (let i = 0; i < 5; i++) u.magazines.push({ rounds: size, size }); u.magazines.push({ rounds: 10, size }); sim.syncReserve(u);
  const big = { x: u.x, y: u.y, team: u.team, rounds: 900, fixture: 'ammo', w: 1.4, d: 1.4, h: .7, hp: 60, maxHp: 60 }, p0 = pouch(u);
  sim.kitStepEnd(u, { arg: { point: big } }, { fx: 'crate' });
  assert.ok(pouch(u) > p0, 'a man one magazine short took nothing from a full cache');
  assert.equal(900 - big.rounds, pouch(u) - p0, 'charged ' + (900 - big.rounds) + ' for ' + (pouch(u) - p0));
  const e = fresh('economy');
  if (e.modeState && e.modeState.ammo) {
    const v = rifleman(e); v.magazines = []; for (let i = 0; i < 6; i++) v.magazines.push({ rounds: 11, size }); e.syncReserve(v);
    e.modeState.ammo[v.team] = 1000; const q0 = pouch(v); e.resupplyAt(v, { fixture: 'hq' });
    assert.equal(1000 - e.modeState.ammo[v.team], pouch(v) - q0, 'economy topped up magazines it did not charge for');
  }
});

test('an M4 man does not hand his magazines to an AK-103 man', () => {
  const sim = fresh(), u = rifleman(sim), v = sim.units.find(x => x.alive && x !== u && x.weapon === 'RIFLE');
  v.weaponId = 'ak103'; const size = sim.magazineSize(u);
  u.magazines = []; for (let i = 0; i < 6; i++) u.magazines.push({ rounds: size, size }); v.magazines = [];
  assert.equal(sim.magazineSize(v), size, 'the case needs two thirty-round magazines');
  assert.equal(sim.crossLevel(u, v, 3), 0, 'magazines of another round changed hands');
});

test('a man and the round at him, turned together, meet the same way at every facing', () => {
  const sim = fresh(), u = rifleman(sim), g = sim.heightAt ? sim.heightAt(u.x, u.y) || 0 : 0;
  const ask = (a, side) => {           // a round flying at his face along his facing, `side` metres to his left
    u.angle = a;
    const head = sim.bodyVolumes(u).find(b => b.region === 'brain'), z = head.z + head.h / 2;
    const fx = Math.cos(a), fy = Math.sin(a), lx = -fy, ly = fx, ox = head.x + lx * side, oy = head.y + ly * side;
    return !!C.segmentBox({ x: ox + fx * 5, y: oy + fy * 5, z }, { x: ox - fx * 5, y: oy - fy * 5, z }, head);
  };
  for (let k = 0; k < 24; k++) {
    const a = k * Math.PI / 12 + .01;
    assert.equal(ask(a, .18), false, 'at ' + (a * 180 / Math.PI).toFixed(0) + ' degrees a round 0.18 m off his head hit it');
    assert.equal(ask(a, .05), true, 'at ' + (a * 180 / Math.PI).toFixed(0) + ' degrees a round 0.05 m off his head missed it');
  }
  u.angle = Math.PI / 4; const h = sim.bodyVolumes(u).find(b => b.region === 'brain');
  assert.ok(h.w < .26 && h.d < .26, 'his head at 45 degrees is ' + h.w.toFixed(3) + ' m across');
  void g;
});

test('a round cracks past a man by the closest it came, however its flight is cut', () => {
  const sim = fresh(); sim.menAlong = undefined;
  const u = rifleman(sim), foe = sim.units.find(x => x.alive && x.team !== u.team && !x.vehicle);
  for (const v of sim.units) if (v !== u) v.alive = false;
  u.x = 90; u.y = 90; const g = sim.heightAt ? sim.heightAt(90, 90) || 0 : 0, V = 880;
  const pass = (hz, cut) => {
    u.suppression = 0; const p = { kind: 'bullet', vx: V, vy: 0, vz: 0, owner: foe.id, team: foe.team }; let x = 0;
    for (let t = 0; t < .2 - 1e-9; t += 1 / hz) {
      const x1 = x + V / hz, cuts = [x]; if (cut != null && cut > x && cut < x1) cuts.push(cut); cuts.push(x1);
      for (let i = 0; i + 1 < cuts.length; i++) sim.crackPass(p, { x: cuts[i], y: 91, z: g + 1.3 }, { x: cuts[i + 1], y: 91, z: g + 1.3 }, (cuts[i + 1] - cuts[i]) / V);
      x = x1;
    }
    return u.suppression;
  };
  const M = S.suppressionModel, want = M.crackStrength * Math.pow(1 - 1 / M.crack, 1.5);
  for (const [hz, cut] of [[30], [60], [240], [1000], [60, 89.7]]) {
    const s = pass(hz, cut);
    assert.ok(Math.abs(s - want) < 1e-9, hz + ' a second' + (cut ? ', cut at a strike' : '') + ': ' + s.toFixed(4) + ', not ' + want.toFixed(4));
  }
});
console.log(n + ' passed');
