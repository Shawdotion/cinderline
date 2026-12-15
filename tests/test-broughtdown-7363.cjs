/* Brought down 7.363: shape and direction. A drop's transport is a body of Wings the battle's rounds now meet: struck, it
   is holed; its elevator's cables cut, its crew fly it on the trim tab; both pilots down, it is lost, comes down, breaks
   and burns where it strikes, its men out of it; and the men under a drop fire at it.  node tests/test-broughtdown-7363.cjs */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert = require('node:assert/strict'), fs = require('node:fs'), path = require('node:path');
for (const [, f] of fs.readFileSync(path.join(GAME, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require(path.join(GAME, f)); }
const S = CinderSim.Simulation, W = globalThis.CinderWings, WS = S.wingsStruck;
let n = 0; const t0 = Date.now(); const test = (name, f) => { f(); console.log('ok   ' + name); n++; };
const reset = () => { for (const k of Object.keys(WS.stats)) WS.stats[k] = typeof WS.stats[k] === 'number' ? 0 : {}; };

/* A stick of ten over an empty field on a 3 km map, the air still, and rounds put through the aircraft as a test bed (aimed
   by its own geometry, not fired by a man): a 7.62 x 51 at 840 m/s from 150 m to the side and 100 m behind its track,
   ten a second at the points named in turn, from 17 s while it is over the map. */
const C9 = new Float64Array(9);
function worldOf(b, at) { W.dcm(b, C9); const rx = at[0] - b.cgx, ry = at[1] - b.cgy, rz = at[2] - b.cgz; return { x: b.e + C9[3] * rx + C9[4] * ry + C9[5] * rz, y: -(b.n + C9[0] * rx + C9[1] * ry + C9[2] * rz), z: -(b.d + C9[6] * rx + C9[7] * ry + C9[8] * rz) }; }
const SPOT = { fuselage: [2, 0, 0], pilotL: [11.2, -0.55, -0.85], pilotR: [11.2, 0.55, -0.85], runE: [-2.0, -0.25, -1.95] };
function drop(aims, secs, rounds, until) {
  reset();
  S.settings = { mode: 'sandbox', environment: 'barren', mapSize: 3000, squads: 2, fires: 'off', biome: 'summer', airborneHeld: 10 };
  const s = new S(31);
  s.wind = s.wind || { x: 0, y: 0 }; s.wind.x = .001; s.wind.y = 0; s.wind.speed = 0; s.wind.gust = 0;
  assert.equal(s.requestDrop(0, { x: 1500, y: 1500 }, 10), null);
  const ac = s.airborne.aircraft[0], b = ac.w.b;
  let fired = 0;
  while (s.time < secs) {
    if (fired < rounds && s.time >= 17 && s.tick % 3 === 0 && ac.x > 50 && ac.x < 2950 && !ac.w.crashed) {
      const T = worldOf(b, SPOT[aims[fired % aims.length]]);
      const fx = Math.cos(ac.angle || 0), fy = Math.sin(ac.angle || 0), gx = T.x - fx * 100 - fy * 150, gy = T.y - fy * 100 + fx * 150, gz = (s.heightAt ? s.heightAt(gx, gy) : 0) + 1.4;
      const v = 840, d = Math.hypot(T.x - gx, T.y - gy, T.z - gz), tof = d / v, ax = T.x + ac.vx * tof, ay = T.y + ac.vy * tof, az = T.z + (ac.vz || 0) * tof + 4.905 * tof * tof, L = Math.hypot(ax - gx, ay - gy, az - gz);
      s.projectiles.push({ x: gx, y: gy, z: gz, px: gx, py: gy, pz: gz, vx: (ax - gx) / L * v, vy: (ay - gy) / L * v, vz: (az - gz) / L * v, team: 1, owner: -1, kind: 'bullet', energy: 3350, mass: .0095, drag: 0,
        penetration: 0, round: '7.62x51', muzzle: v, life: 4, ignored: new Set(), bounces: 0 });
      fired++;
    }
    s.step(1 / 30);
    if (until && until(s, ac)) break;
  }
  return { s, ac, b };
}

test('A round through a transport strikes it: its skin holed, where before every round went through it as through air', () => {
  const { ac, b } = drop(['fuselage'], 21, 20);
  assert.ok(WS.stats.strikes > 0 && ac.w.hit > 0, 'struck: ' + JSON.stringify(WS.stats.byShape));
  let holed = 0; for (const P of b.af.parts) for (const e of P.fx) if (e.def.name === 'bodyskin' && b.s[e.off] > 0) holed += b.s[e.off];
  assert.ok(holed > 0, 'the fuselage\'s skin holed (' + (holed * 1e4).toFixed(1) + ' cm2)');
});

test('Its elevator\'s cables cut, the elevator floats where its trim tab holds it, and the crew fly it on the tab', () => {
  let cutAt = null, z0 = null, zMin = 1e9, zMax = -1e9;
  const { ac, b } = drop(['runE'], 40, 30, (s, a) => {
    if (cutAt == null && a.w.b.cut && a.w.b.cut[W.CH.elevator]) { cutAt = s.time; z0 = a.z; }
    if (cutAt != null && s.time - cutAt < 15) { zMin = Math.min(zMin, a.z); zMax = Math.max(zMax, a.z); }
    return false;
  });
  assert.ok(cutAt != null, 'the elevator\'s run cut');
  assert.ok(b.tab && Number.isFinite(b.tab[W.CH.elevator]), 'the tab holds it at ' + (b.tab ? (b.tab[W.CH.elevator] * 57.3).toFixed(1) : '-') + ' degrees');
  assert.ok(!ac.w.lost, 'not lost for that alone');
  assert.ok(zMax - z0 < 20 && z0 - zMin < 20, 'its height held on the tab for 15 s: ' + Math.round(zMin) + ' to ' + Math.round(zMax) + ' m from ' + Math.round(z0));
});

test('Both pilots down, it is lost: it comes down, breaks and burns where it strikes, and its men come out of it', () => {
  let crew = null;
  const { s, ac } = drop(['pilotL', 'pilotR'], 75, 40, (s, a) => { crew = crew || a.w.seats.filter((q) => q.u != null && q.role !== 'jumper').map((q) => q.u); return !!a.w.crashed && s.time - a.w.crashed.t > 1; });
  assert.ok(/pilots/.test(ac.w.lost || ''), 'lost: ' + ac.w.lost);
  assert.ok(ac.w.crashed && ac.state === 'DOWN', 'down');
  const R = s.airborne.wrecks || [];
  assert.equal(R.length, 1, 'a wreck where it struck');
  assert.ok(Math.hypot(R[0].x - ac.w.crashed.x, R[0].y - ac.w.crashed.y) < 1, 'the wreck at the crash');
  assert.ok(!s.airborne.aircraft.includes(ac), 'no longer flown');
  const aboard = (crew || []).map((id) => s.unitById(id)).filter(Boolean);
  assert.ok(aboard.length === 6 && aboard.every((u) => u.aboard == null && !u.editorRemoved), 'its crew of six out of it: ' + aboard.map((u) => (u.dead ? 'dead' : u.incapacitated ? 'down' : 'up')).join(', '));
  assert.ok((s.fires || []).some((f) => /the fuel of para/.test(f.source || '')), 'its fuel burning');
});

test('The men under a drop fire at its transport, a jet\'s rules and a jet\'s lead, and their rounds meet it', () => {
  reset();
  S.settings = { squads: 4, mapSize: 1200, airborneHeld: 10 };
  const s = new S(23); s.setAutoplay(true);
  const red = s.units.filter((u) => u.team === 1 && u.alive && !u.editorRemoved);
  assert.equal(s.requestDrop(0, { x: red.reduce((a, u) => a + u.x, 0) / red.length, y: red.reduce((a, u) => a + u.y, 0) / red.length }, 10), null);
  /* a round at a transport is one shot at an aim that names it (a burst's later rounds at the same aim); the rounds at
     men in the air carry the same air mark */
  const AT = new WeakSet(), sh0 = s.shoot;
  s.shoot = function (u, target) { const n0 = this.projectiles.length, r = sh0.apply(this, arguments); if (u && target && /^para-/.test(String(target.rotor))) for (let i = n0; i < this.projectiles.length; i++) if (this.projectiles[i].owner === u.id) AT.add(this.projectiles[i]); return r; };
  const seen = new WeakSet(); let up = 0, firing = 0;
  while (s.time < 50) {
    s.step(1 / 30);
    for (const p of s.projectiles) { if (seen.has(p)) continue; seen.add(p); if (AT.has(p)) up++; }
    for (const u of s.units) if (u.intent === 'Firing at the transport') firing++;
  }
  assert.ok(WS.stats.groundRounds > 0 && firing > 0, 'laid at it: ' + WS.stats.groundRounds);
  assert.ok(up > 0, 'rounds up at it: ' + up);
  assert.ok(WS.stats.marks > 0, 'and some meet it: ' + WS.stats.marks + ' crossings, ' + WS.stats.strikes + ' strikes');
});

console.log(n + ' passed in ' + ((Date.now() - t0) / 1000).toFixed(1) + ' s');
