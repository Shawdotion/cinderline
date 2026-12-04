/* The message (7.162): what GPS's satellites say against what they are. Shapes and directions: a clock's relativity is its
   own orbit's (F e sqrt(a) sin E), the broadcast ephemeris is the interface specification's model fitted to the orbit, the
   broadcast clock's error grows with the data's age, Klobuchar's coefficients fitted to yesterday follow today's day, and
   the frame is LNAV's.
   node tests/test-msg-7162.cjs */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert = require('node:assert/strict'), fs = require('node:fs'), path = require('node:path');
const quiet = console.log; console.log = () => {};
for (const [, f] of fs.readFileSync(path.join(GAME, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require(path.join(GAME, f)); }
console.log = quiet;
const tests = []; const test = (n, f) => tests.push([n, f]);
const say = (...a) => console.log('     ' + a.join(' '));
const O = CinderOrbits, G = CinderGPS, X = CinderGPSControl, T = CinderAtlasTime, I = CinderIono, C = 299792458;
const t = T.t(2028, 3, 14, 10, 0), sats = G.sats.filter((s) => s.until === Infinity && t > s.from);

test('a satellite clock\'s relativity is its own orbit\'s: F e sqrt(a) sin E', () => {
  for (const s of sats.slice(0, 6)) {
    let mx = 0; for (let k = 0; k < 48; k++) mx = Math.max(mx, Math.abs(X.clock(s, t + k * 900).rel));
    const el = O.state(s.body, t).el, want = 4.442807633e-10 * el.e * Math.sqrt(el.a);
    say(s.id, 'e', el.e.toFixed(4), 'swings', (mx * 1e9).toFixed(2), 'ns, F e sqrt(a)', (want * 1e9).toFixed(2), 'ns');
    assert.ok(Math.abs(mx - want) < 0.15 * want + 0.2e-9);
  }
});

test('the broadcast ephemeris is the ICD\'s model fitted to the orbit, within centimetres', () => {
  let worst = 0, rms = 0;
  for (const s of sats.slice(0, 8)) {
    const e = X.ephemeris(s, t); rms = Math.max(rms, e.rms);
    for (let dt = -3600; dt <= 3600; dt += 600) { const tt = t + dt, p = X.ephPos(X.ephemeris(s, tt), O.gps(tt).tow), st = O.state(s.body, tt); worst = Math.max(worst, Math.hypot(p.x - st.re[0], p.y - st.re[1], p.z - st.re[2])); }
  }
  say('fit rms at most', (rms * 100).toFixed(1), 'cm; a receiver\'s position from it within', (worst * 100).toFixed(1), 'cm of the orbit');
  assert.ok(rms < 0.2 && worst < 0.3);
});

test('the broadcast clock is the upload\'s forecast, and its error grows as the data ages', () => {
  let young = 0, old = 0, n = 0;
  for (const s of sats) {
    const u = X.upload(s, t), at = (age) => { const tt = u.t + age * 3600, g = O.gps(tt), e = X.ephemeris(s, tt), d = g.tow - e.toc; return Math.abs(e.af0 + e.af1 * d + e.af2 * d * d + X.ephPos(e, g.tow).dtr - X.clock(s, tt).dt) * C; };
    young += at(1); old += at(22); n++;
  }
  say('mean clock error an hour after the upload', (young / n).toFixed(2), 'm, 22 hours after', (old / n).toFixed(2), 'm');
  assert.ok(old > 1.5 * young && old / n < 2);
});

test('Klobuchar\'s coefficients, fitted to yesterday, follow today\'s day and miss what a half cosine cannot', () => {
  const K = X.klobuchar(t), at = (h) => { const tt = T.t(2028, 3, 14, h - 2, 0), g = O.gps(tt); return [X.klobDelay(K, 50.5, 24, Math.PI / 2, 0, g.tow) * C, I.ionoDelay(I.slantTec(50.5, 24, 0.2, Math.PI / 2, 0, 20200, tt).tec, 1575.42)]; };
  const d = at(14), n = at(3);
  say('fit to', K.points, 'places and hours of yesterday, rms', K.rms.toFixed(2), 'm; Vir at 14:00 model', d[0].toFixed(2), 'world', d[1].toFixed(2), 'm; at 03:00 model', n[0].toFixed(2), 'world', n[1].toFixed(2), 'm (the model\'s 5 ns floor)');
  assert.ok(Math.abs(d[0] - d[1]) < 0.3 * d[1]);
  assert.ok(n[0] > n[1], 'the night floor stands over a thin night ionosphere');
});

test('the frame is LNAV\'s: five six-second subframes, 25 pages of the fourth and fifth', () => {
  const w = O.gps(t).week * 604800, at = (tow) => X.timing(O.worldOfGps(w + tow));
  assert.equal(at(0).subframe, 1); assert.equal(at(6).subframe, 2); assert.equal(at(24).subframe, 5); assert.equal(at(30).page, 2); assert.equal(at(17 * 30 + 18).page, 18);
});

let failed = 0;
for (const [n, f] of tests) { try { f(); console.log('PASS ' + n); } catch (e) { failed++; console.log('FAIL ' + n + '\n  ' + (e && e.stack || e)); } }
console.log(failed ? failed + ' FAILED' : 'all ' + tests.length + ' passed');
process.exitCode = failed ? 1 : 0;
