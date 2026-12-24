/* By their own light 7.422: shapes and directions.
   - the light over a lamp's beam adds up to what its mirror was given, and the beam has no edge: from one hundredth of its
     width to the next it never drops by more than a few hundredths of its middle
   - a beam falls as the square of the distance, stops at a wall, and a lamp held at a wall stays on its owner's side of it
   - a car's dipped beam is within its approval's figures at every point of the wall it is tested on
   - a lamp shows its man to others: far more from in front than from the side, and red far less than white
   - his own lit air is a veil: worse in fog, and worst with the lamp by his eye
   - lights on, lights out: said aloud, and done by those who heard; and a leader who knows his work has a light put out unasked
   - the great searchlight: worked by a man of its side, laid on a man 150 m off, and put out or shot out once he can shoot back
   node tests/test-bytheirownlight-7422.cjs */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert = require('node:assert/strict'), path = require('node:path'), fs = require('node:fs');
for (const [, f] of fs.readFileSync(path.join(GAME, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require(path.join(GAME, f)); }
const S = CinderSim.Simulation, FIRST = JSON.parse(JSON.stringify(S.settings || {})), B = S.beams, RAD = Math.PI / 180;
let n = 0, bad = 0; function test(name, f) { try { f(); console.log('PASS ' + name); n++; } catch (e) { bad++; console.log('FAIL ' + name + '\n     ' + String(e.message).split('\n')[0]); } }
function battle(more, seed = 7) {
  S.settings = { ...JSON.parse(JSON.stringify(FIRST)), aiProfile: 'tactical', mode: 'skirmish', scenario: 'none', mapSize: 240, timeOfDay: 'night', nightSky: 'over', weather: 'CLEAR', biome: 'woodland', grid: 'down', fires: 'off', drones: 0,
    squadsBlue: 1, squadsRed: 1, armour: 'none', transport: 'none', ...(more || {}) };
  const s = new S(seed); s.setAutoplay(false); s.step(1 / 30); return s;
}

test('a beam holds the light its mirror was given, and has no edge', () => {
  for (const k of B.KEYS) {
    const L = B.LAMPS[k]; if (L.dip) continue; const N = 6000, w = L.out; let sum = 0, was = null, step = 0;
    /* (the bare spill beside the mirror is counted apart: it does end, at the lamp's rim) */
    const spill = (t) => { if (!(L.Is > 0 && t < L.rim * 1.07)) return 0; let e = (L.rim * 1.07 - t) / (L.rim * 0.14); e = e >= 1 ? 1 : e * e * (3 - 2 * e); return L.Is * Math.cos(t) * e; };
    for (let i = 0; i < N; i++) { const t = (i + 0.5) / N * w; sum += 2 * Math.PI * Math.sin(t) * (B.candela(L, t) - spill(t)) * w / N; }
    for (let i = 0; i <= 100; i++) { const c = B.candela(L, i / 100 * w) / L.I0; if (was != null) step = Math.max(step, was - c); was = c; }
    assert.ok(Math.abs(sum / L.core - 1) < 0.05, k + ': ' + sum.toFixed(0) + ' lm of ' + L.core.toFixed(0)); assert.ok(step < 0.09, k + ' drops ' + step.toFixed(3) + ' of its middle in one step');
  }
});

/* a man with a rifle light, held where he is, looking the way he is told */
function lit(s, key, x, y, a) {
  const u = s.units.find((v) => v.alive && v.team === 0 && !v.vehicle); u.manual = true; u.nightSight = false;
  u._put = () => { u.x = x; u.y = y; u.path = []; u.posture = 'stand'; u.angle = u.facing = u.head = u.aimAngle = a; u.lamps = { g: u.weaponId, d: 0, f: null, list: [{ key, at: { head: 'brow', angle: 'strap', hand: 'pocket' }[key] || 'gun', red: false }] }; u.lampHeld = key === 'hand'; u.torch = true; u.lamp = key; u.lampSet = { on: true, key, red: !!u._red }; u.lampRed = !!u._red; u._lampUp = true; };
  for (let i = 0; i < 4; i++) { u._put(); s.step(1 / 30); } u._put(); return u;
}
test('it falls as the square of the distance, and stops at a wall', () => {
  const s = battle(); s.objects = []; s.trees = []; s.foliage = []; s.buildings = []; s.rebuildSpatial(); const y = 100, u = lit(s, 'rail', 60, y, 0), z = (x) => s.heightAt(x, y) + 1.3;
  const at = (d) => s.beamLuxAt({ x: 60 + d, y, z: s.heightAt(60, y) + 1.45 }), near = at(20), far = at(40);
  assert.ok(near / far > 3.2 && near / far < 4.8, '20 m ' + near.toFixed(1) + ' lux, 40 m ' + far.toFixed(1));
  s.object(80, y, 0.4, 12, 3, 'brick', 500, 0); s.rebuildSpatial(); for (let i = 0; i < 20; i++) { u._put(); s.step(1 / 30); } u._put();
  assert.ok(at(40) < near * 0.002, 'behind a wall ' + at(40)); assert.ok(z(60) > 0);
});
test('a lamp held at a wall stays on its owner\'s side of it', () => {
  const s = battle(), u = s.units.find((v) => v.alive && !v.vehicle), o = { x: 0, y: 0, z: 0, a: 0, e: 0 }; let tried = 0, past = 0;
  const walls = s.objects.filter((q) => q.hp > 0 && q.h > 1.8 && Math.min(q.w, q.d) < 0.5 && Math.max(q.w, q.d) > 2).slice(0, 25); u.posture = 'stand'; u.leanX = u.leanY = 0; u._lampUp = true;
  for (const w of walls) for (const gap of [0.28, 0.55]) for (const side of [1, -1]) {
    const thin = w.w < w.d; u.x = w.x + (thin ? side * (w.w / 2 + gap) : 0); u.y = w.y + (thin ? 0 : side * (w.d / 2 + gap)); if (!s.standable(u, 0.25)) continue;
    u.angle = u.head = u.facing = thin ? (side > 0 ? Math.PI : 0) : side > 0 ? -Math.PI / 2 : Math.PI / 2;
    for (const key of ['rail', 'hand', 'head']) { u.torch = true; u.lamp = key; S.lampPlace(s, u, key, o); if (Math.hypot(o.x - u.x, o.y - u.y) < 0.02) continue; tried++; const r = s.ray({ x: u.x, y: u.y, z: o.z }, { x: o.x, y: o.y, z: o.z }, u); if (r && r.t < 1 && !(r.o && r.o.terrain)) past++; }
  }
  assert.ok(tried > 40, 'only ' + tried + ' places tried'); assert.equal(past, 0, past + ' of ' + tried + ' lamps past a wall');
});

test('a dipped beam is within its approval at every point it is tested on', () => {
  const T = S.traffic, L = T.model.lamps, cd = (h, e) => T.beamCd(L.car / 2, 1, 0, Math.cos(e * RAD) * Math.cos(h * RAD), Math.cos(e * RAD) * Math.sin(h * RAD), Math.sin(e * RAD));
  /* degrees across and up, candela at most (<) or at least (>): the points of UN Regulation 112 for a lamp of class B, driving on the right, as recalled */
  for (const [k, h, e, op, v] of [['B50L', -3.43, 0.57, '<', 350], ['75R', 1.15, -0.57, '>', 10100], ['75L', -3.43, -0.57, '<', 10600], ['50L', -3.43, -0.86, '<', 13200], ['50R', 1.72, -0.86, '>', 10100], ['50V', 0, -0.86, '>', 5100], ['25L', -9, -1.72, '>', 1700], ['25R', 9, -1.72, '>', 1700]]) {
    const I = cd(h, e); assert.ok(op === '<' ? I <= v : I >= v, k + ' ' + I.toFixed(0) + ' cd, wants ' + op + ' ' + v);
  }
});

test('it shows him to others: most from in front, and red far less than white', () => {
  const s = battle(); s.objects = []; s.trees = []; s.foliage = []; s.buildings = []; s.rebuildSpatial();
  const eye = s.units.find((v) => v.alive && v.team === 1 && !v.vehicle); eye.nightSight = false;
  const seen = (key, a, red) => { const u = s.units.find((v) => v.alive && v.team === 0 && !v.vehicle); u._red = red; const m = lit(s, key, 60, 100, a); eye.x = 160; eye.y = 100; eye.posture = 'stand'; for (let i = 0; i < 12; i++) { m._put(); eye.x = 160; eye.y = 100; eye.path = []; s.step(1 / 30); } m._put(); eye.x = 160; eye.y = 100; return s.lampSeen(eye, m); };
  const front = seen('head', 0), side = seen('head', Math.PI / 2), red = seen('head', 0, true);
  assert.ok(front > side * 20 && side > 0, 'in front ' + front.toPrecision(3) + ' times what an eye notices, from the side ' + side.toPrecision(3)); assert.ok(red < front * 0.5 && red > 0, 'red ' + red.toPrecision(3));
});

test('his own lit air is a veil: worse in fog, worst by the eye', () => {
  const veil = (weather, key) => { const s = battle({ weather }); s.objects = []; s.trees = []; s.foliage = []; s.buildings = []; s.rebuildSpatial(); const u = lit(s, key, 60, 100, 0), g = s.heightAt(60, 100); return s.hazeOver(u, 60, 100, g + 1.65, 100, 100, s.heightAt(100, 100) + 1); };
  const clear = veil('CLEAR', 'head'), fog = veil('FOG', 'head'); assert.ok(fog > clear * 20, 'clear ' + clear + ', fog ' + fog);
  const own = (weather, key) => veil(weather, key) / B.LAMPS[key].I0; assert.ok(own('FOG', 'head') > own('FOG', 'hand') * 2, 'for its candela: by the eye ' + own('FOG', 'head') + ', in the hand ' + own('FOG', 'hand'));
});

test('lights on, lights out: done by those who heard', () => {
  const s = battle({ factions: ['militia', 'militia'], mapSize: 500 }, 4); s.setControl('blue'); for (let i = 0; i < 60; i++) s.step(1 / 30);
  const k = s.units.find((v) => v.team === 0 && v.alive).squad, L = s.unitById(s.commandNet.squads[k].leader); s.possess(L); const men = s.units.filter((v) => v.squad === k && v.alive && v !== L), view = { at: { x: L.x + 30, y: L.y }, yaw: 0 };
  const say = (t) => { const r = s.readOrder(L, t, view); assert.equal(r.orders.length, 1, t); assert.equal(r.orders[0].o.kind, 'lights', t); const g = s.sayOrders(L, r.orders.map((o) => o.o))[0]; assert.ok(g && g.said, JSON.stringify(g)); for (let i = 0; i < 180; i++) s.step(1 / 30); return s.wordLast.heard; };
  /* (shots may cover a word: he says it again, as anybody would) */
  let h = 0; for (let i = 0; i < 4 && !h; i++) h = say('get your lights on'); assert.ok(h > 0, 'nobody heard him'); const on = men.filter((v) => v.torch).length; assert.ok(on > 0, 'told lights on, and nobody has one lit');
  for (let i = 0; i < 4 && men.some((v) => v.lightsOrder !== 'out'); i++) say('kill the lights'); assert.equal(men.filter((v) => v.lightsOrder === 'out' && v.torch).length, 0, 'told out, and still lit');
});
test('a leader who knows his work has a light put out unasked; a raw one lets it burn', () => {
  const how = (skill) => {
    const s = battle({ factions: ['militia', 'militia'], mapSize: 500 }, 4); s.setControl('blue'); for (let i = 0; i < 60; i++) s.step(1 / 30);
    const k = s.units.find((v) => v.team === 0 && v.alive).squad, L = s.unitById(s.commandNet.squads[k].leader), base = s.skill.bind(s); s.skill = (u, q) => u === L && q === 'fieldcraft' ? skill : base(u, q);
    const m = s.units.find((v) => v.squad === k && v !== L && v.alive && S.lampsOf(s, v).some((q) => q.key !== 'ir' && !q.red) && Math.hypot(v.x - L.x, v.y - L.y) < 30); assert.ok(m, 'no lamp in the section'); m.lightsOrder = 'on';
    let was = false; for (let i = 0; i < 300; i++) { L.memory = { x: L.x + 90, y: L.y, time: s.time - 5, id: null, source: 'sound' }; s.step(1 / 30); if (m.torch) was = true; else if (was) return s.time; } return was ? Infinity : null;
  };
  const good = how(0.8), raw = how(0.2); assert.ok(good < 1e6, 'he never had it put out'); assert.equal(raw, Infinity);
});

test('the great searchlight is worked, laid on a man, and put out once he can shoot back', () => {
  const s = battle({ mode: 'sandbox', mapSize: 600 }), D = 150; let X = 0, Y = 0;
  for (let y = 60; y < s.map.h - 60 && !Y; y += 12) for (let x = 60; x < s.map.w - D - 60; x += 12) { const z = s.heightAt(x, y) + 1.2; if (!s.blocked(x, y, 1.6) && !s.blocked(x + D, y, 1) && !s.losBlocked({ x: x + 1.5, y, z }, { x: x + D, y, z: s.heightAt(x + D, y) + 0.8 }, null, null)) { X = x; Y = y; break; } }
  assert.ok(X, 'no open ground'); const r = s.adminSpawn({ kind: 'soldier', team: 0, x: X + D, y: Y }), q0 = s.adminSpawn({ kind: 'searchlight', team: 1, x: X, y: Y }); assert.ok(r.ok && q0.ok, r.error || q0.error);
  const m = s.unitById(r.made[0]), q = s.searchlights[0]; let on = 0, most = 0, off = null;
  for (let i = 0; i < 30 * 30 && off == null; i++) { s.step(1 / 30); if (q.on) { on++; most = Math.max(most, s.beamLuxAt({ x: m.x, y: m.y, z: s.heightAt(m.x, m.y) + 1 })); } else if (on > 30 || q.broken) off = s.time; if (!m.alive) break; }
  assert.ok(q.man != null, 'nobody works it'); assert.ok(on > 20, 'lit for ' + on + ' steps'); assert.ok(most > 500, 'the most on him ' + most.toFixed(0) + ' lux'); assert.ok(off != null || !m.alive, 'thirty seconds, and it was neither out nor he down');
});

console.log(n + ' passed' + (bad ? ', ' + bad + ' FAILED' : '')); process.exit(bad ? 1 : 0);
