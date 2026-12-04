/* On deck 7.48: a carrier's flight deck as the battle's jets' ground, her catapults, the wind over her deck; the battle's
   jets in the battle's moving air.

   Shape and direction: that jets parked on a carrier steaming and rolling stay where they stand on her deck and go with
   her; that the wind over her deck is her own way and the wind she steams into; that a catapult throws a jet off her bow
   at about the airspeed her catapult officer set it for, and she flies away and holds her circle, in a calm and in a
   force 7; that on a runway a headwind shortens a take-off run; that a jet flying a straight track across the wind holds
   it by heading into the wind (her crab); that in a calm a shell meets the sea at its still level; and that the page's
   changed scripts compile. */
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert = require('node:assert/strict');
const fs = require('node:fs'), vm = require('node:vm');
let n = 0; function test(name, f) { f(); console.log('PASS ' + name); n++; }
for (const [, f] of fs.readFileSync(GAME + '/index.html', 'utf8').matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require('../game/' + f); }
const S = CinderSim.Simulation, DK = S.deckModel, FL = CinderFlight;
function carrier(force, kn, seed) {
  S.settings = { mode: 'sandbox', environment: 'barren', weather: 'CLEAR', timeOfDay: 'day', squads: 2, mapSize: 240, drones: 0, atlas: false, season: 'summer',
    aiProfile: 'tactical', lighting: 'natural', fires: 'off', factions: ['coalition', 'federation'],
    atSea: { force, hours: 24, swell: 'none', from: 0, size: 4000, ships: [{ cls: 'carrier', heading: 0, x: 2000, y: 3500, speed: kn, jets: 4 }] } };
  const s = new S(seed || 31); s.setAutoplay(true);
  const v = s._ships[0]; run(s, 20);
  return { s, v, jets: s.aircraft.filter((p) => p.carrier === v.id) };
}
const run = (s, secs) => { for (let i = 0; i < Math.round(secs * 30); i++) s.step(1 / 30); };

test('Jets parked on a carrier steaming and rolling stay where they stand on her deck, and go with her', () => {
  const { s, v, jets } = carrier(5, 20);
  assert.equal(jets.length, 4, 'four jets parked on her deck');
  const at = jets.map((p) => [p.fm.dk.x, p.fm.dk.y]);
  run(s, 60);
  for (let i = 0; i < jets.length; i++) {
    const p = jets[i];
    assert.ok(p.fm.gnd && p.fm.dk, 'still on her deck');
    assert.ok(Math.hypot(p.fm.dk.x - at[i][0], p.fm.dk.y - at[i][1]) < 0.05, 'stood fast on her deck');
    assert.ok(Math.abs(p.speed - Math.hypot(v._ch.vx, v._ch.vy)) < 0.6, 'going at her speed: ' + p.speed.toFixed(1));
  }
});

test('The wind over her deck is her way and the wind she steams into', () => {
  const calm = carrier(0, 25), wind = carrier(4, 20);
  const shipC = Math.hypot(calm.v._ch.vx, calm.v._ch.vy), shipW = Math.hypot(wind.v._ch.vx, wind.v._ch.vy), w = Math.hypot(wind.s.wind.x, wind.s.wind.y);
  assert.ok(Math.abs(DK.windOverDeck(calm.s, calm.v) - shipC) < 0.5, 'calm: her own way, ' + shipC.toFixed(1) + ' m/s');
  assert.ok(DK.windOverDeck(wind.s, wind.v) > shipW + 0.5 * w, 'into a wind of ' + w.toFixed(1) + ' m/s: ' + DK.windOverDeck(wind.s, wind.v).toFixed(1));
});

test('A catapult throws her off the bow at about the airspeed it was set for, and she flies away and holds her circle', () => {
  for (const [force, kn] of [[0, 25], [7, 15]]) {
    const { s, v } = carrier(force, kn, 33);
    const p = s.launchFromDeck(v);
    assert.ok(p, 'a jet to the catapult');
    run(s, 70);
    const d = p.deck, want = 1.2 * FL.wingStall(p, 1);
    assert.ok(d.end && Math.abs(d.endAir - want) < 0.1 * want, 'force ' + force + ': ' + (d.endAir || 0).toFixed(1) + ' m/s of air at the end of the stroke, set for ' + want.toFixed(1));
    run(s, 110);
    assert.ok(!p.crashed && p.z > 450 && Math.hypot(p.x - v.x, p.y - v.y) > 3000, 'force ' + force + ': flying ' + p.z.toFixed(0) + ' m up, ' + (Math.hypot(p.x - v.x, p.y - v.y) / 1000).toFixed(1) + ' km out');
  }
});

test('On a runway a headwind shortens the take-off run (her wing feels her airspeed)', () => {
  const runOf = (wind) => {
    /* (a flat field, as the cable's checks have it: at sea the ground under a wheel is the bed, 60 m down, and a jet
       rolling there would feel the wind of the bottom of the sea, which is none) */
    const s = { heightAt: () => 0, map: { w: 6000, h: 1000 }, weather: 'CLEAR', seed: 1, time: 0 };
    s.wind = { x: wind, y: 0, dir: 0, speed: Math.abs(wind), gust: 1 };
    const p = { id: 'runway-test', model: 'hornet', skill: 0.8, massK: 1 };
    FL.wingPark(s, p, 3000, 500, Math.PI);
    p.fm.eng = 1; p.fm.flap = 1;
    let x0 = p.fm.x, t = 0;
    /* (rolled first: a jet just parked has no weight on her wheels yet, which wingLift reads as flying) */
    do { FL.wingRoll(s, p, { thr: 1, brake: 0, rotate: (p.fm.va || 0) > 1.1 * FL.wingStall(p, 1) }, 1 / 30); t += 1 / 30; } while (t < 60 && !FL.wingLift(s, p));
    return Math.abs(p.fm.x - x0);
  };
  const still = runOf(0), headwind = runOf(10);
  /* (the run goes as (V_lift - wind)^2: a 10 m/s wind is some 7 m/s at her wing near the ground, a fifth off a 700 m run) */
  assert.ok(headwind < 0.9 * still, 'run ' + still.toFixed(0) + ' m in still air, ' + headwind.toFixed(0) + ' m into 10 m/s');
});

test('A jet flying a straight track across the wind holds it by heading into the wind', () => {
  const { s } = carrier(0, 0.01, 37);
  s.wind = { x: 0, y: 15, dir: Math.PI / 2, speed: 15, gust: 1 };
  const p = { id: 'cross-test', model: 'hornet', skill: 0.9, massK: 1 };
  FL.wingState(s, p);
  Object.assign(p.fm, { x: 0, y: 2000, z: 800, vx: 170, vy: 15, vz: 0 });
  for (let i = 0; i < 30 * 40; i++) FL.wingStep(s, p, { dir: [1, 0, 0], V: 170 }, 1 / 30);
  assert.ok(Math.abs(p.fm.y - 2000) < 120, 'off her track ' + (p.fm.y - 2000).toFixed(0) + ' m after 40 s in a 15 m/s crosswind');
  assert.ok(Math.sin(p.angle) < -0.04, 'heading into the wind: ' + (p.angle * 57.3).toFixed(1) + ' deg');
});

test('In a calm a broadside meets the sea at its still level, not its bed, and stands its columns', () => {
  /* (a sea with no waves has no wave surface to ask; Big guns 7.45's shells went on through it to the bed) */
  const G = S.gunneryModel;
  S.settings = { mode: 'sandbox', environment: 'barren', weather: 'CLEAR', timeOfDay: 'day', squads: 2, mapSize: 240, drones: 0, atlas: false, season: 'summer',
    aiProfile: 'tactical', lighting: 'natural', fires: 'off', factions: ['coalition', 'federation'],
    atSea: { force: 0, hours: 24, swell: 'none', from: 0, size: 4000, ships: [{ cls: 'battleship', heading: 90, x: 2000, y: 2000, speed: 1 }] } };
  const s = new S(12); s.setAutoplay(true); run(s, 30);
  const w = s._ships[0], B = G.batteryOf(s, w);
  s.layBattery(w, w.angle + Math.PI / 2, 3 * Math.PI / 180); run(s, 50);
  const L = []; G.onLanded = (sim, o, sea) => L.push({ z: o.z, sea });
  try { for (const m of B.mounts) for (const g of m.guns) G.fireGun(s, w, w._ch, B, m, g, 0); run(s, 40); } finally { G.onLanded = null; }
  assert.ok(L.length >= 6, 'shells down: ' + L.length);
  for (const o of L) assert.ok(o.sea && Math.abs(o.z) < 1, 'met the sea at ' + o.z.toFixed(1) + ' m, ' + (o.sea ? 'a column' : 'a burst on the bed'));
});

test('The page\'s changed scripts compile', () => {
  for (const f of ['deck.js', 'flight.js', 'gunnery.js', 'hull.js', 'atsea.js', 'atsea-ui.js']) new vm.Script(fs.readFileSync(GAME + '/' + f, 'utf8'), { filename: f });
});
console.log(n + ' passed');
