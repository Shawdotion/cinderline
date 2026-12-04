/* The atlas 7.14: every battle on the map of its world, dated, and kept.

   What these check, in shape and direction rather than golden numbers: that the Vir grown from its lore is a river a
   real one could be (its length, its flow at the sea, its towns in their order down it, wider downstream); that the sky
   is ours (the midsummer sun at the Vir's mouth stands 90 - 54.3 + 23.4 = 59 degrees high at noon; a January night is
   dark); that the war counts its own years ("Tue 14 Mar, the war's third year" is now); that a place's day is the same
   day whoever asks (two battles near each other on one day share their weather); that a fight is placed only where the
   war put its two armies (the Whistle against the Fifth only in the month the lore allows; the works against an
   exercise nowhere); that the season follows the day (snow lying makes a winter battle); and that a battle without a
   place in its settings is the battle it always was, the atlas on or off. */
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert = require('node:assert/strict');
const fs = require('node:fs');
let n = 0; function test(name, f) { f(); console.log('PASS ' + name); n++; }
/* the battle, as the proofs load it */
for (const [, f] of fs.readFileSync(GAME + '/index.html', 'utf8').matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require('../game/' + f); }
const S = CinderSim.Simulation;
const BASE = { aiProfile: 'tactical', timeOfDay: 'day', weather: 'CLEAR', lighting: 'natural', environment: 'barren', biome: 'summer', fires: 'off', mode: 'skirmish',
  scenario: 'none', compactLayout: '', squads: 3, mapSize: 180, armour: 'none', transport: 'none', obstacles: 'none', fireSupport: 'none', vehicleLoadout: 'varied',
  airborneHeld: 0, factions: ['coalition', 'federation'], drones: 0, country: 'off' };
const digest = (extra, on, secs = 20) => {
  S.atlasModel.on = on; S.settings = JSON.parse(JSON.stringify({ ...BASE, ...extra }));
  const s = new S(4242); for (let i = 0; i < secs * 10; i++) s.step(0.1);
  S.atlasModel.on = true;
  return JSON.stringify(s.units.map(u => [Math.round(u.x * 100), Math.round(u.y * 100), u.alive ? 1 : 0, (u.wounds || []).length]));
};

test('A battle without a place is the battle it always was, the atlas on or off', () => {
  assert.equal(digest({}, true), digest({}, false));
});

/* the page's share: the map, the clock, the placing */
for (const f of ['atlas-vir-data.js', 'atlas-planet-data.js', 'atlas.js', 'atlas-time.js', 'atlas-place.js']) require('../game/' + f);
const A = globalThis.CinderAtlas, T = globalThis.CinderAtlasTime, PL = globalThis.CinderSim.Simulation.atlasPlace;

test('The Vir is a river a real one could be', () => {
  const sh = A.sheet('vir'), P = sh.river.pts, mouth = P[P.length - 1];
  assert(sh.river.length > 900 && sh.river.length < 1300, 'length ' + sh.river.length + ' km');
  assert(mouth[3] > 900 && mouth[3] < 3000, 'flow at the sea ' + mouth[3] + ' m3/s');
  const order = ['Punt', 'the Low Valley fort', 'Bystritsa', 'the airfield', 'Verkhniy Ples', 'Krutoyar', 'Starograd', 'Ust-Vir'].map(n => A.place(n).km);
  for (let i = 1; i < order.length; i++) assert(order[i] < order[i - 1], 'down the river in order: ' + order.join(' > '));
  assert(A.riverAt('vir', 10).w > A.riverAt('vir', 600).w && A.riverAt('vir', 600).w > A.riverAt('vir', 1040).w, 'wider downstream');
  assert.equal(A.place('Krutoyar').bank, 'E', 'the Line on the high east bank');
});

test('The sky is ours: the midsummer sun at the mouth, a January night', () => {
  const noon = T.sun(54.3, 24, T.t(2027, 6, 21, 12, 24, 2)).elev;
  assert(Math.abs(noon - (90 - 54.3 + 23.44)) < 0.6, 'noon ' + noon.toFixed(2));
  assert(T.sun(51.56, 24.39, T.t(2028, 1, 9, 23, 0, 2)).elev < -18, 'dark at 23:00 in January');
  const d = T.sunDay(51.56, 24.39, T.t(2028, 3, 14, 12, 0, 2), 2);
  const len = (d.sunset - d.sunrise) / 3600;
  assert(len > 11.5 && len < 12.2, 'a day near the equinox is about twelve hours: ' + len.toFixed(2));
});

test('The war counts its own years; no year of ours is shown', () => {
  assert.equal(T.label(T.WAR.now).split(' · ')[0], "Tue 14 Mar, the war's third year");
  assert.match(T.label(T.WAR.began), /the war's first year/);
  assert(!/20\d\d|19\d\d/.test(T.label(T.WAR.now)), 'no year of ours');
});

test('A place\'s day is the same day whoever asks', () => {
  const t1 = T.t(2027, 1, 20, 9, 0, 2), t2 = T.t(2027, 1, 20, 15, 0, 2);
  const a = T.weather({ sheet: 'vir', x: 20, y: 120, lat: 51.6, lon: 24.4, elev: 80, sea: 310 }, t1);
  const b = T.weather({ sheet: 'vir', x: 30, y: 140, lat: 51.8, lon: 24.5, elev: 70, sea: 290 }, t2);
  assert.equal(a.kind, b.kind); assert.equal(a.snowCm > 0, b.snowCm > 0);
});

test('A fight is placed only where the war put its two armies', () => {
  assert.equal(PL.placeFight('machines', 'baseline', 1), null, 'the works never fought an exercise');
  for (let seed = 1; seed <= 12; seed++) {
    const f = PL.placeFight('militia', 'legion', seed);
    assert(f && f.theatre.key === 'oneonce', 'the Whistle and the Fifth met once: ' + (f && f.theatre.key));
    const g = PL.placeFight('legion', 'federation', seed);
    assert(g && ['lowvalley', 'foreland'].includes(g.theatre.key), 'the Fifth against Zarechye: ' + g.theatre.key);
  }
});

test('The season follows the day: snow lying makes a winter battle', () => {
  assert.equal(PL.biomeFor({ snowCm: 12, frost: true, tempC: -6, leaf: 0 }, 20, 'fieldsE'), 'winter');
  assert.notEqual(PL.biomeFor({ snowCm: 0, frost: false, tempC: 19, leaf: 1 }, 200, 'woods'), 'winter');
});

console.log(n + ' passed');
