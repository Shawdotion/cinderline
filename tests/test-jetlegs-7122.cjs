/* Jet legs 7.122: a jet comes down onto her legs, and they take her sink over their stroke. Shape and direction:
   - flown down onto a runway, her sink is taken over several steps with her legs' stroke, not stopped in one
   - each type's legs take the sink its gear is rated to within their travel with her wing carrying her weight, a lesser
     sink in less stroke at a lesser push, and a sink well past it bottoms them
   - she stands on them at rest, mg/k into their stroke, her datum h above the ground as it always was
   - put down on a carrier's heaving deck, her sink is the one she has against the deck, and her legs then ride it
     within their travel
   node tests/test-jetlegs-7122.cjs   (TREE=<dir> for another tree) */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert = require('node:assert/strict'), path = require('node:path'), fs = require('node:fs');
const TREE = path.resolve(process.env.TREE || GAME);
for (const [, f] of fs.readFileSync(path.join(TREE, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require(path.join(TREE, f)); }
const S = CinderSim.Simulation, FL = CinderFlight, G = 9.81, DEG = Math.PI / 180;
const tests = []; const test = (n, f) => tests.push([n, f]);
const flat = () => ({ heightAt: () => 0, map: { w: 20000, h: 20000 }, weather: 'CLEAR', seed: 1, time: 0 });

/* a jet flown down a glide onto a flat runway, then rolled out on her wheels, every step kept */
function landing(model, glide) {
  const s = flat(), p = { id: "td-" + model, model, skill: .8, massK: 1 }, dt = 1 / 60, g = (glide || 1.5) * DEG;
  FL.wingState(s, p);
  const V = 1.25 * FL.wingStall(p, 1), K = FL.GEAR[model];
  Object.assign(p.fm, { x: 1000, y: 5000, z: K.h + FL.restOf(p, K) + 25, vx: V * Math.cos(g), vy: 0, vz: -V * Math.sin(g), flap: 1, thr: .3 });
  const rows = []; let touch = null;
  for (let i = 0; i < 60 * 40 && (touch == null || rows.length - touch < 120); i++) {
    if (!p.fm.gnd) { FL.wingStep(s, p, { dir: [Math.cos(g), 0, -Math.sin(g)], V, land: true, precise: true }, dt); const sk = FL.wingTouch(s, p); if (sk != null) touch = rows.length, p.sink = sk; }
    else FL.wingRoll(s, p, { thr: 0, brake: 1, heading: 0 }, dt);
    s.time += dt;
    rows.push({ gnd: !!p.fm.gnd, vz: p.fm.vz, z: p.fm.z, stroke: p.fm.stroke, N: p.fm.N || 0 });
  }
  return { p, rows, touch, dt, K };
}

test('flown down onto a runway, her sink is taken over her legs\' stroke, not stopped in one step', () => {
  for (const model of ['viper', 'hog', 'hornet']) {
    const { p, rows, touch, dt, K } = landing(model);
    assert.ok(touch > 0, model + ': down on her wheels');
    const v0 = -rows[touch - 1].vz;
    assert.ok(v0 > .5 && Math.abs(p.sink - v0) < .1, model + ': she came down sinking ' + v0.toFixed(2) + ' m/s (met at ' + p.sink.toFixed(2) + ')');
    let n = 0, top = 0, dv = 0;
    for (let i = touch; i < rows.length && rows[i].vz < 0; i++) { n++; top = Math.max(top, rows[i].stroke); dv = Math.max(dv, rows[i].vz - rows[i - 1].vz); }
    assert.ok(n >= 4, model + ': her sink taken over ' + n + ' steps');
    assert.ok(top > .01 && top < K.legs.travel, model + ': in ' + (top * 100).toFixed(1) + ' cm of her legs\' ' + (K.legs.travel * 100) + ' cm');
    assert.ok(dv < .4 * v0, model + ': no step took more than four tenths of it: at most ' + dv.toFixed(3) + ' of ' + v0.toFixed(3) + ' m/s (' + (dv / dt / G).toFixed(2) + ' g, where a stop in a step was ' + (v0 / dt / G).toFixed(1) + ')');
  }
});

test('each type\'s legs take its rated sink within their travel; a lesser sink less; well past it they bottom', () => {
  const dt = 1 / 60;
  /* dropped onto its legs at a sink, its wing carrying its weight, until its sink is gone */
  function drop(model, v) {
    const K = FL.GEAR[model], p = { model, massK: 1 }, m = FL.WING[model].mass, reach = K.h + FL.restOf(p, K);
    let z = reach, vz = -v, top = 0, push = 0, on = false;
    for (let i = 0; i < 240; i++) {
      const R = FL.legsStep(m, z, vz, 0, reach, K.legs, 0, 0, on, dt);
      z = R.z; vz = R.vz; on = true;
      top = Math.max(top, reach - z); push = Math.max(push, R.J / dt);
      if (vz >= 0) break;
    }
    return { top, n: push / (m * G), travel: K.legs.travel };
  }
  for (const model of Object.keys(FL.GEAR)) {
    const v = FL.GEAR[model].sink, d = drop(model, v), r = drop(model, v / 2), over = drop(model, v * 1.25);
    assert.ok(d.top <= d.travel * 1.03 && d.top > d.travel * .9, model + ': its rated sink ' + v + ' m/s taken in ' + d.top.toFixed(3) + ' of ' + d.travel + ' m');
    assert.ok(r.top < d.top && r.n < d.n, model + ': half of it in less stroke at a lesser push (' + r.top.toFixed(3) + ' m, ' + r.n.toFixed(2) + ' g against ' + d.n.toFixed(2) + ')');
    assert.ok(over.top > over.travel, model + ': a quarter past it bottoms them (' + over.top.toFixed(3) + ' m)');
  }
});

test('she stands on them at rest, mg/k into their stroke, her datum h above the ground as it always was', () => {
  for (const model of Object.keys(FL.GEAR)) {
    const s = flat(), p = { id: 'park-' + model, model, skill: .8, massK: 1 }, K = FL.GEAR[model], m = FL.WING[model].mass;
    FL.wingPark(s, p, 500, 500, 0);
    for (let i = 0; i < 120; i++) FL.wingRoll(s, p, { V: 0, brake: 1 }, 1 / 60);
    assert.ok(Math.abs(p.fm.z - K.h) < 1e-6, model + ': at ' + p.fm.z.toFixed(6) + ' m, h ' + K.h);
    assert.ok(Math.abs(p.fm.N / (m * G) - 1) < 1e-6 && Math.abs(p.fm.stroke - m * G / K.legs.k) < 1e-6, model + ': her weight on them, ' + (p.fm.stroke * 100).toFixed(1) + ' cm in');
  }
});

test('put down on a carrier\'s heaving deck, her sink is against the deck, and her legs then ride it within their travel', () => {
  S.settings = { mode: 'sandbox', environment: 'barren', weather: 'CLEAR', timeOfDay: 'day', squads: 2, mapSize: 240, drones: 0, atlas: false, season: 'summer',
    aiProfile: 'tactical', lighting: 'natural', fires: 'off', factions: ['coalition', 'federation'],
    atSea: { force: 6, hours: 24, swell: 'none', from: 0, size: 4000, ships: [{ cls: 'carrier', heading: 0, x: 2000, y: 3500, speed: 20, jets: 0 }] } };
  const s = new S(41), dt = 1 / 60; s.setAutoplay(true);
  for (let i = 0; i < 60 * 15; i++) s.step(dt);
  const v = s._ships[0], DK = S.deckModel, D = DK.deckOf(v), Ld = DK.LAND.carrier, P = [0, 0];
  DK.onLine(D, Ld, Ld.aim, 0, P);
  const p = s.parkOnDeck(v, 'hornet', P[0], P[1], -Ld.ang, { callsign: 'Test' });
  s.aircraft = s.aircraft.filter((q) => q !== p);
  FL.wingRoll(s, p, { thr: 0, brake: 1 }, dt);
  const F = p.fm, K = FL.GEAR.hornet, reach = K.h + FL.restOf(p, K), sink = 3.5;
  /* lifted off it, just clear, sinking 3.5 m/s against it and running up her landing line at 30 m/s over it */
  const sf = FL.surfaceOf(s, F.x, F.y, F.z), psi = Math.atan2(v._ch.R[3], v._ch.R[0]) - Ld.ang;
  Object.assign(F, { gnd: false, dk: null, z: sf.z + reach + .02, vx: sf.vx + 30 * Math.cos(psi), vy: sf.vy + 30 * Math.sin(psi), vz: sf.vz - sink, flap: 1, thr: .7, eng: 1, n: 1, ph: 0 });
  p.z = F.z; p.pitch = 5 * DEG;
  let met = null, top = 0, gap = 0, heave = 0, z0 = null;
  for (let i = 0; i < 60 * 4; i++) {
    s.step(dt);
    if (!F.gnd) {
      const V = Math.hypot(F.vx, F.vy, F.vz);
      FL.wingStep(s, p, { dir: [F.vx / V, F.vy / V, F.vz / V], V, land: true }, dt);
      const k = FL.wingTouch(s, p); if (k != null) met = k;
      continue;
    }
    FL.wingRoll(s, p, { thr: 0, brake: 1 }, dt);
    const fr = FL.frameOf(s, F.dk); if (!fr) break;
    top = Math.max(top, F.stroke); gap = Math.max(gap, Math.abs(F.z - (fr.z + K.h)));
    if (z0 == null) z0 = fr.z; heave = Math.max(heave, Math.abs(fr.z - z0));
  }
  assert.ok(met != null && F.dk && F.dk.ship === v.id, 'down on her deck');
  assert.ok(Math.abs(met - sink) < .4, 'met it sinking ' + met.toFixed(2) + ' m/s against it, as she was put to it at ' + sink);
  assert.ok(heave > .1, 'the deck moved under her: ' + heave.toFixed(2) + ' m');
  assert.ok(top > .05 && top < K.legs.travel, 'her legs took it in ' + (top * 100).toFixed(1) + ' cm of their ' + K.legs.travel * 100);
  assert.ok(gap < K.legs.travel, 'and rode the deck within their travel: her datum at most ' + (gap * 100).toFixed(1) + ' cm off where it stands at rest on it');
});

let fail = 0;
for (const [n, f] of tests) { try { f(); console.log('ok   ' + n); } catch (e) { fail++; console.log('FAIL ' + n + '\n     ' + (e && e.message)); } }
console.log(fail ? fail + ' of ' + tests.length + ' failed' : 'all ' + tests.length + ' passed');
process.exit(fail ? 1 : 0);
