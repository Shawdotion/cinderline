/* The constellation (7.160): GPS in orbit in the world. Shapes and directions, against what the change did not make: the
   GPS Performance Standard's own slots and its stated regression, a direct integration of the same forces, the ICD's
   codes; then the sky over a battle: as many satellites up as the constellation puts there, their signals weaker low,
   the battle's own ground taking its share, the upper air's delay with the sun, and the battle itself untouched.
   node tests/test-sky-7160.cjs */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert = require('node:assert/strict'), fs = require('node:fs'), path = require('node:path');
const quiet = console.log; console.log = () => {};
for (const [, f] of fs.readFileSync(path.join(GAME, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require(path.join(GAME, f)); }
require(path.join(GAME, 'atlas-place.js'));
console.log = quiet;
const tests = []; const test = (n, f) => tests.push([n, f]);
const say = (...a) => console.log('     ' + a.join(' '));
const S = CinderSim.Simulation, O = CinderOrbits, G = CinderGPS, Sa = CinderSats, T = CinderAtlasTime, K = CinderSky, R = S.radio, I = CinderIono;
const RAD = Math.PI / 180, DAY = 86400;

test('GPS time and the frame stand where the Standard puts them', () => {
  const te = O.epoch(), g = O.gps(te);
  say('the Standard\'s epoch: week', g.week, 'time of week', g.tow, 'GPS - UTC', g.leap, 's; Greenwich', (O.era(te) / RAD).toFixed(3), 'degrees from the frame\'s x');
  assert.equal(g.week, 1930); assert.equal(g.tow, 0); assert.equal(g.leap, 17);
  assert.equal(O.gps(T.t(2028, 3, 14)).leap, 18);
  assert.ok(Math.abs(O.era(te) / RAD - 100.765) < 1e-9);
  /* (the IAU's sidereal time agrees with the Standard's angle) */
  const d = T.jd(te) - 2451545, gmst = ((280.46061837 + 360.98564736629 * d) % 360 + 360) % 360;
  assert.ok(Math.abs(gmst - 100.765) < 0.01, 'GMST ' + gmst);
});

test('each of the 24 slots crosses the equator on the Standard\'s ground track, and its plane drifts at its rate', () => {
  const te = O.epoch(), a = O.keptA(G.U_RATE, 0, Math.cos(55 * RAD), 26559800);
  let worst = 0;
  for (const k of Object.keys(G.slots).filter((k) => k.length === 2)) {
    const [raan, u, glan] = G.slots[k];
    const b = O.body({ key: k, anchor: { t: te, a, i: 55, node: raan, e: 0, argp: 0 }, keep: { t: te, u: u * RAD, udot: G.U_RATE, node: raan * RAD, nodeDot: G.NODE_RATE } });
    let t0 = te + ((360 - u) % 360) / 360 * (2 * Math.PI / G.U_RATE) - 600, t1 = t0 + 1200;
    for (let i = 0; i < 40; i++) { const tm = (t0 + t1) / 2; if (O.state(b, tm).r[2] < 0) t0 = tm; else t1 = tm; }
    const st = O.state(b, t1), lon = ((Math.atan2(st.re[1], st.re[0]) / RAD) % 360 + 360) % 360;
    worst = Math.max(worst, Math.abs(((lon - glan + 450) % 180) - 90));
  }
  const rate = (tb) => { const b = O.body({ key: 'r', anchor: { t: te, a, i: 55, node: 100, e: 0.005, argp: 30 }, opts: { thirdBodies: tb } }); let dO = (O.elementsOf(O.meanAt(b, te + 365 * DAY)).node - O.elementsOf(O.meanAt(b, te)).node) / RAD; return (((dO + 540) % 360) - 180) / 365; };
  const r0 = rate(false), r1 = rate(true);
  say('worst equator crossing off the Standard\'s:', worst.toFixed(4), 'deg; the node', r0.toFixed(5), 'deg/day from the flattening,', r1.toFixed(5), 'with the Moon and the Sun (the Standard: -0.0402); mean semi-major axis', (a / 1000).toFixed(1), 'km');
  assert.ok(worst < 0.02);
  assert.ok(Math.abs(r1 + 0.0402) < 0.0005 && Math.abs(r0 + 0.0388) < 0.0005 && r1 < r0, 'the Moon and the Sun add to the regression');
});

test('the theory flies within metres of the same forces integrated directly', () => {
  const t0 = T.t(2028, 3, 14, 6, 0), b = O.body({ key: 'c', anchor: { t: t0, a: 26560000, i: 55.3, node: 40, e: 0.0005, argp: 70, M: 10 } });
  const s0 = O.state(b, t0), out = [];
  for (const h of [1, 6, 24]) {
    const c = O.cowell(s0.r, s0.v, t0, t0 + h * 3600, { h: 20, thirdBodies: true, j34: true }), s = O.state(b, t0 + h * 3600);
    out.push(Math.hypot(c.r[0] - s.r[0], c.r[1] - s.r[1], c.r[2] - s.r[2]));
  }
  say('a near-circular GPS orbit, J2 to J4, the Moon and the Sun: apart by', out.map((x) => x.toFixed(0)).join(', '), 'm after 1, 6 and 24 h (the tide alone moves it 600 m)');
  assert.ok(out[0] < 30 && out[1] < 120 && out[2] < 300);
});

test('the C/A codes are the ICD\'s', () => {
  const OCT = [0o1440, 0o1620, 0o1710, 0o1744, 0o1133, 0o1455, 0o1131, 0o1454, 0o1626, 0o1504];
  for (let p = 1; p <= 10; p++) { const c = G.caCode(p); let v = 0; for (let i = 0; i < 10; i++) v = v * 2 + (c[i] < 0 ? 1 : 0); assert.equal(v, OCT[p - 1], 'PRN ' + p); }
  /* (a Gold code's cross-correlation with another stays at three values, the largest 65 of 1023) */
  const a = G.caCode(1), b = G.caCode(2); let worst = 0;
  for (let k = 0; k < 1023; k++) { let s = 0; for (let i = 0; i < 1023; i++) s += a[i] * b[(i + k) % 1023]; worst = Math.max(worst, Math.abs(s)); }
  say('PRN 1 to 10 first chips match; PRN 1 against PRN 2 at most', worst, 'of 1023');
  assert.ok(worst <= 65);
});

/* a battle on the Vir at noon on the war's day */
const lat = 50.5, lon = 24;
const battle = (h, want, day) => {
  const d = day || [2028, 3, 14];
  S.settings = { aiProfile: 'tactical', timeOfDay: 'day', weather: 'CLEAR', lighting: 'natural', environment: 'woodland', squads: 2, mapSize: 1000, armour: 'none', transport: 'none', fireSupport: 'none', mode: 'skirmish', scenario: 'none', fires: 'off', drones: 0 };
  S.settings.atlas = S.atlasPlace.record({ lat, lon, elev: K.site(lat, lon).elev, land: 'vir' }, T.t(d[0], d[1], d[2], h, 0, 0), null, 'test');
  const sim = new S(4); if (want) Sa.want(sim, true);
  for (let i = 0; i < 3 * 30; i++) sim.step(1 / 30);
  return sim;
};
const sim = battle(10, true), sky = Sa.sky(sim), rows = sky.rows.filter((r) => r.status === 'healthy' && r.el > 0);

test('over a battle: as many satellites as the constellation puts there, weaker the lower they stand', () => {
  const hi = rows.filter((r) => r.el > 45 * RAD), lo = rows.filter((r) => r.el < 15 * RAD), mean = (xs) => xs.reduce((s, r) => s + r.cn0, 0) / xs.length;
  say(rows.length, 'healthy up over the Vir;', hi.length, 'above 45 degrees at', mean(hi).toFixed(1), 'dB-Hz,', lo.length, 'under 15 at', mean(lo).toFixed(1));
  assert.ok(rows.length >= 8 && rows.length <= 14);
  assert.ok(hi.length && lo.length && mean(hi) > mean(lo));
  /* (a spare is up there and silent) */
  for (const r of sky.rows) if (r.status === 'spare') assert.equal(r.cn0, -Infinity);
});

test('the battle\'s own ground takes its share, and only that', () => {
  const P = sky.place;
  let n = 0;
  for (const r of rows) {
    const L = r.link.paths[0], open = R.spaceLink({ id: r.id, re: r.re, W: r.sat.W, gain: r.sat.gain, f: r.sat.f }, { lat: P.lat, lon: P.lon, h: 1.5, set: 'gnss' }, { t: sky.t });
    const took = L.terrain + L.wallDb + L.leafDb;
    if (took > 0.5) n++;
    assert.ok(Math.abs((open.cn0 - L.echo + open.paths[0].echo - took) - r.cn0) < 0.6, r.id + ': ' + open.cn0 + ' less ' + took + ' vs ' + r.cn0);
  }
  /* and under the battle's trees in July (in March they are bare: the world's leaves come with the spring's warmth): the
     place whose line to the highest satellite crosses most leaves, its signal the open sky's less those leaves */
  const jul = battle(10, true, [2027, 7, 15]), js = Sa.sky(jul), jrows = js.rows.filter((r) => r.status === 'healthy' && r.el > 0);
  const hs = jrows[0], sat = { id: hs.id, re: hs.re, W: hs.sat.W, gain: hs.sat.gain, f: hs.sat.f };
  let wood = null, L = null;
  for (let x = 40; x < jul.map.w; x += 40) for (let y = 40; y < jul.map.h; y += 40) {
    const l = R.spaceLink(sat, { x, y, h: 1.5, set: 'gnss' }, { sim: jul, t: js.t });
    if (!L || l.paths[0].leafDb > L.paths[0].leafDb) { L = l; wood = { x, y }; }
  }
  const open = R.spaceLink(sat, { lat: P.lat, lon: P.lon, h: 1.5, set: 'gnss' }, { t: js.t });
  const p = L.paths[0];
  say('the open sky\'s signal, less the battle\'s hills, walls and leaves on each line, is the battle\'s (', n, 'of', rows.length, 'lost something at the open middle); in a wood at', wood.x + ',' + wood.y, hs.id, 'loses', p.leafDb.toFixed(1), 'dB to', p.leaves.toFixed(0), 'm of leaves:', open.cn0.toFixed(1), '->', L.cn0.toFixed(1), 'dB-Hz');
  assert.ok(p.leafDb > 1);
  assert.ok(Math.abs((open.cn0 - open.paths[0].echo + p.echo - p.terrain - p.wallDb - p.leafDb) - L.cn0) < 0.6);
});

test('the delays come down with the signal: the ionosphere\'s with the sun, the air\'s as the line lengthens', () => {
  const at = (h) => I.ionoDelay(I.slantTec(lat, lon, 0.2, 90 * RAD, 0, 20200, T.t(2028, 3, 14, h, 0) - 2 * 3600).tec, 1575.42);
  const noon = at(12), night = at(3), z = R.airDelay(lat, lon, 200, 90 * RAD, T.t(2028, 3, 14, 10)), low = R.airDelay(lat, lon, 200, 10 * RAD, T.t(2028, 3, 14, 10));
  say('the ionosphere straight up', noon.toFixed(1), 'm at noon,', night.toFixed(1), 'm at three in the morning; the air', z.total.toFixed(2), 'm straight up,', low.total.toFixed(1), 'm at 10 degrees');
  assert.ok(noon > 2 * night);
  assert.ok(z.total > 2.0 && z.total < 2.7 && low.total > 4.5 * z.total);
  for (const r of rows) assert.ok(r.tropo > 0 && r.iono > 0);
});

test('the battle is the same whether its sky is read or not', () => {
  const key = (s) => s.units.map((u) => u.x.toFixed(6) + ',' + u.y.toFixed(6) + ',' + (u.hp || 0)).join(';');
  const a = battle(10, false), b = battle(10, true);
  assert.equal(key(a), key(b));
  assert.equal(Sa.sky(a).rows.length, 0); assert.ok(Sa.sky(b).rows.length > 0);
  say('two battles from one seed, one with its sky read every second: the same to the bit');
});

let failed = 0;
for (const [n, f] of tests) { try { f(); console.log('PASS ' + n); } catch (e) { failed++; console.log('FAIL ' + n + '\n  ' + (e && e.stack || e)); } }
console.log(failed ? failed + ' FAILED' : 'all ' + tests.length + ' passed');
process.exitCode = failed ? 1 : 0;
