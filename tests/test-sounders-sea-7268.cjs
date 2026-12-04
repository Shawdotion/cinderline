/* Sounders aboard, sea and rail: a vessel's whistle by her length and her signals by the Rules of the Road; a
   locomotive's horn by its railway's rules. Shape and direction.   node tests/test-sounders-sea.cjs   (TREE=<dir> for another
   tree). index.html is the lead's: the family's scripts are loaded after its own, as the page will load them. */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert = require('node:assert/strict'), path = require('node:path'), fs = require('node:fs');
const TREE = path.resolve(process.env.TREE || GAME);
for (const [, f] of fs.readFileSync(path.join(TREE, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require(path.join(TREE, f)); }
for (const f of ['sounders-sea.js', 'sounders-rail.js']) if (!/sounders-(sea|rail)\.js/.test(fs.readFileSync(path.join(TREE, 'index.html'), 'utf8')) || !globalThis.CinderSim.Simulation[f === 'sounders-sea.js' ? 'soundersSea' : 'soundersRail']) require(path.join(TREE, f));
const S = CinderSim.Simulation, B = S.beepModel, M = B.math, SEA = S.soundersSea, RAIL = S.soundersRail;
const tests = []; const test = (n, f) => tests.push([n, f]);
const DEG = Math.PI / 180;
const atSea = (ships, o) => {
  S.settings = Object.assign({ mode: 'sandbox', environment: 'barren', weather: 'CLEAR', timeOfDay: 'day', squads: 2, mapSize: 240, drones: 0, atlas: false, season: 'summer',
    aiProfile: 'tactical', lighting: 'natural', fires: 'off', factions: ['coalition', 'federation'] }, o || {});
  S.settings.atSea = { force: 2, hours: 24, swell: 'none', from: 247.5, size: 4000, weather: S.settings.weather, ships };
  const s = new S(7); s.setAutoplay(true); return s;
};
const run = (s, sec, dt) => { for (let i = 0; i < Math.round(sec / dt); i++) s.step(dt); };
const said = (who) => (SEA.trace || []).filter((r) => r[1] === 'whistle:v' + who.id).map((r) => r[2]);

test('Annex III: each whistle by its vessel\'s length, its note lower and its level higher the longer she is; the horns\' levels by their standards', () => {
  const C = CinderShips.CLASSES, rows = [];
  for (const k of ['lcvp', 'lca', 'lct', 'tanker', 'destroyer', 'freighter', 'transport', 'roro', 'battleship']) {
    const L = C[k].L, f = SEA.noteOf(L), a = SEA.ANNEX.find((x) => L >= x.L);
    rows.push(k + ' ' + L + ' m ' + f.toFixed(0) + ' Hz ' + SEA.bandLevel(L, f) + ' dB');
    assert(f >= a.band[0] && f <= a.band[1], k + ': ' + f.toFixed(0) + ' Hz outside ' + a.band);
  }
  console.log('  ' + rows.join('; '));
  assert(SEA.noteOf(150) < SEA.noteOf(98) && SEA.noteOf(250) < SEA.noteOf(150) && SEA.bandLevel(250, 140) > SEA.bandLevel(110, 240), 'not by length');
  const T = B.devices.railTyfon, K5 = B.devices.railK5, at100ft = K5.L1 + M.aw(K5.f) - 20 * Math.log10(30.48);
  console.log('  tyfon ' + (T.L1 - 20 * Math.log10(5)).toFixed(1) + ' dB at 5 m (GOST 28466-90: 120 +/- 5); K5LA ' + at100ft.toFixed(1) + ' dB(A) at 100 ft (49 CFR 229.129: 96 to 110)');
  assert(Math.abs(T.L1 - 20 * Math.log10(5) - 120) < .01 && at100ft >= 96 && at100ft <= 110, 'the horns\' levels');
  const P = SEA.placeOn('destroyer'), F = S.hullModel.FORM.destroyer;
  assert(P[2] > F.D + 3 && P[0] > -10, 'not up on her funnel');
});

test('Two ships closing head on are both in doubt (five short and rapid); one alters to starboard (one short), the other goes astern (three short); a boat backing near another (three short on her horn)', () => {
  SEA.trace = [];
  const s = atSea([{ cls: 'freighter', heading: 90, speed: 12, x: 1200, y: 2000 }, { cls: 'tanker', heading: 270, speed: 12, x: 2600, y: 2000 },
    { cls: 'lcvp', heading: 0, speed: 0, x: 1000, y: 3200 }, { cls: 'lcvp', heading: 0, speed: 0, x: 1080, y: 3200 }]);
  const [a, b, c] = s.vehicles.filter((q) => q.ship);
  run(s, 20, 1 / 10);
  a.helm.course += 30 * DEG; b.helm.telegraph = -2; c.helm.telegraph = -3;
  run(s, 60, 1 / 10);
  const wa = s.beeps.byKey.get('whistle:v' + a.id), wc = s.beeps.byKey.get('whistle:v' + c.id);
  console.log('  freighter (' + wa.f.toFixed(0) + ' Hz, ' + wa.L1.toFixed(0) + ' dB at 1 m, ' + wa.off.map((x) => x.toFixed(0)).join('/') + ' m on her): ' + said(a).join(', ') +
    '; tanker: ' + said(b).join(', ') + '; boat (' + wc.f.toFixed(0) + ' Hz, ' + wc.L1.toFixed(0) + ' dB): ' + said(c).join(', '));
  assert(said(a)[0] === 'doubt' && said(b)[0] === 'doubt', 'not in doubt');
  assert(said(a).includes('starboard') && said(b).includes('astern') && said(c).includes('astern'), 'the manoeuvring signals');
  const R = SEA.blastsOf('RRRRR', SEA.handOf(a.id)), S3 = SEA.blastsOf('SSS', SEA.handOf(b.id));
  assert(R.length === 5 && R.every((x) => x[0] <= .7) && S3.every((x) => x[0] >= .8 && x[0] <= 1.2), 'Rule 32\'s lengths');
});

test('Fog: one prolonged at most every two minutes making way, two prolonged about two seconds apart lying stopped; a warship under fire keeps silent', () => {
  SEA.trace = [];
  const s = atSea([{ cls: 'destroyer', heading: 90, speed: 12, x: 1000, y: 1000 }, { cls: 'transport', heading: 90, speed: 0, x: 3000, y: 3000 }, { cls: 'destroyer', heading: 0, speed: 12, x: 3000, y: 1000 }], { weather: 'FOG' });
  const [d, t, e] = s.vehicles.filter((q) => q.ship);
  const ev = [];
  for (let i = 0; i < 10 * 250; i++) { e.helm.dodge = { base: null, at: -1e9, last: s.time }; s.step(1 / 10); for (const v of [d, t]) { const w = s.beeps && s.beeps.byKey.get('whistle:v' + v.id); if (w) for (const g of w.ev) if (!ev.some((x) => x[0] === v && x[1] === g[0])) ev.push([v, g[0], g[1]]); } }
  const at = (v) => ev.filter((x) => x[0] === v).map((x) => x[1]), ds = at(d), ts = at(t);
  const gaps = ds.slice(1).map((x, i) => x - ds[i]), pair = ts[1] - ts[0] - ev.find((x) => x[0] === t)[2];
  console.log('  visibility ' + (CinderLightSeen.visKm(s) * 1000).toFixed(0) + ' m; destroyer under way: blasts at ' + ds.map((x) => x.toFixed(0)).join(', ') + ' s, each ' + ev.find((x) => x[0] === d)[2] +
    ' s; transport stopped: ' + ts.map((x) => x.toFixed(1)).join(', ') + ' (' + pair.toFixed(1) + ' s between); destroyer under fire: ' + said(e).length);
  assert(ds.length >= 2 && ds[0] < 30 && gaps.every((g) => g <= 120), 'not at most every two minutes');
  assert(ev.filter((x) => x[0] === d).every((x) => x[2] >= 4 && x[2] <= 6), 'not prolonged');
  assert(ts.length >= 2 && pair > 1.5 && pair < 2.5, 'not two prolonged');
  assert(said(e).length === 0, 'a warship in action sounded');
});

test('Out of the fog an enemy: her director takes him and she goes to action stations, the general alarm\'s gong about 100 strokes a minute for 20 s (its voice switched on); her fog signals stop', () => {
  SEA.trace = []; const was = SEA.gong; SEA.gong = true;
  const s = atSea([{ cls: 'destroyer', heading: 90, speed: 15, x: 1200, y: 2000, team: 0 }, { cls: 'destroyer', heading: 270, speed: 15, x: 2400, y: 2050, team: 1 }], { weather: 'FOG' });
  const [a] = s.vehicles.filter((q) => q.ship);
  let at = null, segs = null;
  for (let i = 0; i < 10 * 90; i++) { s.step(1 / 10); const g = s.beeps && s.beeps.byKey.get('gq:v' + a.id); if (g && at == null) at = s.time; if (g && at != null && s.time > at + 5 && !segs) segs = s.beepSegs(g, g.t0, g.t0 + 30); }
  SEA.gong = was;
  const fogAfter = (SEA.trace || []).filter((r) => r[1] === 'whistle:v' + a.id && r[2] === 'fogWay' && r[0] > at).length;
  console.log('  alarm as her director took the enemy at ' + (at == null ? '-' : at.toFixed(1)) + ' s: ' + (segs ? segs.length + ' strokes over ' + (segs[segs.length - 1][0] - segs[0][0]).toFixed(1) + ' s' : 'none') +
    '; her fog signals before it ' + said(a).filter((x) => x === 'fogWay').length + ', after ' + fogAfter);
  assert(at != null && a.battery && a.battery.target != null, 'no alarm');
  const span = segs[segs.length - 1][0] - segs[0][0], rate = (segs.length - 1) / span * 60;
  assert(rate > 85 && rate < 115 && span <= SEA.gqFor, 'not the alarm\'s pace');
  assert(fogAfter === 0, 'fog signals in action');
});

test('A locomotive\'s horn by its railway\'s rules: one long for a crossing and for a man beside the line, short blasts for a man on it inside the stopping distance, which he hears; on a North American line two long, one short and one long held until the engine is on the crossing', () => {
  const window = (rules) => {
    const line = []; for (let x = -20; x <= 500; x += 52) line.push([x, 240]);
    S.settings = { mode: 'sandbox', environment: 'barren', weather: 'CLEAR', timeOfDay: 'day', squads: 1, mapSize: 480, drones: 0, armour: 'none', transport: 'none', fireSupport: 'none',
      obstacles: 'none', fires: 'off', aftermath: false, aiProfile: 'tactical', lighting: 'natural', factions: ['coalition', 'federation'],
      railWatch: { size: 480, no: 7, side: 'coalition', label: 'test', t0: 0, u0: 0, mid: 260, line, width: 7.5, tracks: 1, rules,
        cars: [{ cls: 'rail_bison', loads: [] }, { cls: 'rail_bison', loads: [] }, { cls: 'rail_flat', loads: [] }, { cls: 'rail_van', loads: [] }, { cls: 'rail_van', loads: [] }],
        run: [-60, -2600, 20, 0, -1400, 20, 200, 2600, 20] } };
    const s = new S(5), y0 = s.railWatch.line.pts[0][1];
    s.roads.push({ points: [[380, y0 - 180], [380, y0 + 180]], width: 6, surface: 'asphalt' });
    return { s, y0 };
  };
  const { s, y0 } = window('1520');
  s.squads.push({ key: 'LINE', team: 0, type: 'ASSAULT', initial: 2, index: 0, aggression: .3, flankSign: 1 });
  const on = s.newInfantry(0, 'RIFLE', 'LINE', { x: 460, y: y0 + .6 }), by = s.newInfantry(0, 'RIFLE', 'LINE', { x: 180, y: y0 + 4.5 });
  RAIL.trace = []; B.trace = [];
  for (let i = 0; i < 4 * 95; i++) { s.step(.25); on.x = 460; on.y = y0 + .6; by.x = 180; by.y = y0 + 4.5; }
  const tr = RAIL.trace.map((r) => r[2]), dn = RAIL.trace.find((r) => r[2] === 'danger'), K = s.railWatch;
  const front = -1400 + 20 * dn[0], stop = 20 * (RAIL.react + (3 + K.len / 150) / 2) + 400 / (2 * RAIL.brake), heard = B.trace.find((r) => r[2] === on.id && r[1] === 'railTyfon');
  console.log('  1,520 mm: ' + RAIL.trace.map((r) => r[2] + ' ' + r[0].toFixed(1) + ' s (' + r[3] + ')').join(', ') + '; danger ' + (480 - front).toFixed(0) + ' m short of him (stopping ' + stop.toFixed(0) +
    ' m); he hears it at ' + heard[3] + ' dB over his ' + heard[4] + ' dB');
  assert(tr[0] === 'warn' && tr[1] === 'crossing' && dn && 480 - front <= stop && 480 - front > stop - 30 && heard[3] > heard[4], 'the 1,520 mm horn');
  const { s: u } = window('us');
  RAIL.trace = [];
  for (let i = 0; i < 4 * 95; i++) u.step(.25);
  const x = RAIL.trace.find((r) => r[2] === 'crossing'), H = RAIL.handOf(u.railWatch.cars[0].id), L = x[3].split('/').map(Number);
  const end = x[0] + B.every + H.react + L.reduce((p, q) => p + q, 0) + 3 * H.g, reach = (400 + 1400) / 20;
  console.log('  North America: ' + x[3] + ' s blasts from ' + x[0].toFixed(1) + ' s, ' + (reach - x[0]).toFixed(1) + ' s short of the crossing; the last ends ' + (end - reach).toFixed(2) + ' s from the engine reaching it');
  assert(L.length === 4 && L[2] < L[0] && L[3] >= L[0] && reach - x[0] >= 15 && reach - x[0] <= 20.5 && Math.abs(end - reach) < 1, 'the crossing\'s pattern');
});

let fails = 0;
for (const [n, f] of tests) { try { f(); console.log('ok   ' + n); } catch (e) { fails++; console.log('FAIL ' + n + '\n     ' + (e && e.stack || e)); } }
console.log(fails ? fails + ' failed' : 'all ' + tests.length + ' passed');
process.exit(fails ? 1 : 0);
