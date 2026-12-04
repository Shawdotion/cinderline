/* Sounders aboard, the air: the tones in the crews' headsets, each for its own reason. Shape and direction.
     node tests/test-sounders-air.cjs   (TREE=<dir> for another tree) */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert = require('node:assert/strict'), path = require('node:path'), fs = require('node:fs');
const TREE = path.resolve(process.env.TREE || GAME);
for (const [, f] of fs.readFileSync(path.join(TREE, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require(path.join(TREE, f)); }
require(path.join(TREE, 'sounders-air.js'));   // (index.html is the lead's: loaded here by hand until it lists it)
const S = CinderSim.Simulation, B = S.beepModel, M = B.math, A = B.air, FL = CinderFlight;
const tests = []; const test = (n, f) => tests.push([n, f]);
const say = (t) => console.log('  ' + t);
const tick = (s, sec) => { for (let i = 0; i < Math.round(sec / B.every); i++) { s.time += B.every; M.step(s); } };
const bat = (o, seed) => { S.settings = Object.assign({ mode: 'battle', mapSize: 1000, biome: 'summer', seed: seed || 3 }, o || {}); const s = new S(seed || 3); s.setAutoplay(true); s.wind = { x: 0, y: 0 };
  for (const u of s.units) { u.team = 0; u.x = 10; u.y = 10 + (u.id % 60) * 3.5; u.path = []; u.goal = null; } return s; };
/* every beep a sounder sets down, kept as it goes (the battle lets old ones go after ten seconds) */
const keep = (s, key, out) => { const q = s.beeps && s.beeps.byKey.get(key); if (q) for (const g of q.ev) if (!out.some((x) => x[0] === g[0])) out.push(g.slice()); return out; };

test('an H-60 that loses both engines at 150 m: its warning unit sweeps 700 to 1,700 Hz while an engine is out or the rotor is under 95 %, stops when the air has it back, and its radar altimeter sounds once, at its bug', () => {
  const s = bat(), T = CinderRotors.TYPES.h60, at = s.rotorSpot({ x: 150, y: 500 }, T, 80) || { x: 150, y: 500 };
  const h = s.rotorMake('h60', 0, { x: at.x, y: at.y, h: 0, speed: 0, angle: 0, state: 'LANDED', callsign: 'P1' }); h.skill = .75;
  s.rotorFly(h, [{ x: 950, y: 500, h: 150, v: 40 }], 'hold');
  for (let i = 0; i < 30 * 90; i++) { s.step(1 / 30); if (Math.abs(h.h - 150) < 3 && Math.abs(h.speed - 40) < 2 && s.time > 12) break; }
  const q = s.beeps.air.rotor.get(h.id);
  assert(!s.beeps.byKey.get('unit:' + h.id) && Math.abs(q.bug - 120) < 1 && q.armed, 'quiet in the cruise, the bug at 80 % of 150 m');
  h.parts.engineL.lost = true; h.parts.engineR.lost = true; h.parts.engineL.hp = 0; h.parts.engineR.hp = 0;
  const t0 = s.time; s.rotorFail(h, 'engineR', 'Both engines are hit and fail.');
  const ev = [], om = [], hs = []; let off = null, back = null, cross = null;
  for (let i = 0; i < 30 * 60 && h.state !== 'DOWN'; i++) {
    s.step(1 / 30); keep(s, 'unit:' + h.id, ev); om.push([s.time - t0, h.fm.om]); hs.push([s.time, h.h]);
    const u = s.beeps.byKey.get('unit:' + h.id);
    if (u && !u.on && off == null) off = s.time - t0;
    if (u && u.on && off != null && back == null) back = s.time - t0;
    const r = s.beeps.byKey.get('radalt:' + h.id); if (r && cross == null) cross = { at: r.at, ev: r.ev.map((g) => g.slice()) };
  }
  const low = om.reduce((a, b) => (b[1] < a[1] ? b : a)), first = ev[0], hAt = hs.reduce((a, b) => (Math.abs(b[0] - cross.at) < Math.abs(a[0] - cross.at) ? b : a));
  say('the rotor fell to ' + (low[1] * 100).toFixed(1) + ' % at ' + low[0].toFixed(1) + ' s; the unit sounded from ' + (first[0] - t0).toFixed(2) + ' s, ' + first[2].toFixed(0) + ' to ' + first[3].toFixed(0) + ' Hz over ' + first[1].toFixed(3) + ' s, every ' + (ev[1][0] - ev[0][0]).toFixed(3) + ' s; off at ' + off.toFixed(1) + ' s' + (back != null ? ', on again at ' + back.toFixed(1) + ' s (the cushion spends the rotor)' : ''));
  say('radar altimeter: through its bug of ' + q.bug + ' m at ' + hAt[1].toFixed(1) + ' m, ' + (cross.at - t0).toFixed(2) + ' s in; its alarm ' + cross.ev.map((g) => g[2].toFixed(0) + '/' + g[3].toFixed(0) + ' Hz ' + g[4] + ' for ' + g[1].toFixed(2) + ' s, ' + (g[0] - cross.at).toFixed(2) + ' s after').join('; '));
  assert(first[0] - t0 < .5 && Math.abs(first[3] / first[2] - 1700 / 700) < .01 && Math.abs(first[1] / (ev[1][0] - ev[0][0]) - .85 / .97) < .01, 'not the master warning\'s sweep');
  assert(low[1] < .95 && off > 2 && off < 9, 'the tone did not follow the rotor and the drill');
  assert(cross && Math.abs(hAt[1] - 120) < 3 && cross.ev.length === 1 && cross.ev[0][4] === 'alt:2' && Math.abs(cross.ev[0][1] - 2) < .1, 'the radar altimeter at its bug');
  const old = bat({ era: '1944' }); assert(!M.fits(old, B.devices.warnUnit) && M.fits(bat({ era: 'cold' }), B.devices.warnUnit), 'the ages'); delete S.settings.era;
});

/* a jet set down in the air as a test bed: nothing flies it (only the beeps' step runs), its wing's state as given */
function jet(s, model, team, x, y, agl, v, o) {
  const g = s.heightAt ? s.heightAt(x, y) || 0 : 0, p = Object.assign({ id: 'bed-' + model + '-' + team + '-' + Math.round(x), model, team, x, y, z: g + agl, angle: 0, speed: v, pitch: 0, roll: 0, gone: false, gear: 0 }, o || {});
  s.aircraft = s.aircraft || []; s.aircraft.push(p); const F = FL.wingState(s, p); F.gnd = false; F.vz = 0; F.n = 1; F.nStall = 3;
  return p;
}
test('an A-10 low and slow and coming down with its wheels up sounds the wheels-up horn, 250 Hz five times a second; wheels down, nothing; its stall tone chops faster the nearer the wing is to its stall', () => {
  const s = bat({}, 4), p = jet(s, 'hog', 0, 500, 500, 300, 70); p.fm.vz = -3.5;
  tick(s, 2);
  const hq = s.beeps.byKey.get('gear:' + p.id), ev = hq.ev.slice(-6), gap = (ev[ev.length - 1][0] - ev[0][0]) / (ev.length - 1);
  say('wheels up at 300 m, 136 kt, sinking 3.5 m/s: ' + ev[0][2].toFixed(0) + ' Hz, ' + (ev[0][1] * 1000).toFixed(0) + ' ms on, ' + (1 / gap).toFixed(2) + ' a second');
  assert(hq.on && Math.abs(ev[0][2] - 250) <= 50 && 1 / gap >= 4.5 && 1 / gap <= 6.1 && Math.abs(ev[0][1] / gap - .5) < .01, 'not MIL-STD-411\'s wheels-up signal');
  p.gear = 1; tick(s, 1);
  assert(!hq.on, 'the horn with its wheels down');
  const rate = (share) => { p.fm.n = 1; p.fm.nStall = 1 / share; tick(s, 1.5); const q = s.beeps.byKey.get('stall:' + p.id); return q && q.on ? q.rate : 0; };
  const r = [.8, .85, .93, .99].map(rate);
  say('stall tone at ' + [.8, .85, .93, .99].map((x, i) => x + ' of its lift: ' + (r[i] ? r[i].toFixed(1) + ' Hz' : 'none')).join(', '));
  assert(r[0] === 0 && r[1] > 1 && r[2] > r[1] && r[3] > 9, 'the stall tone');
});

test('a warning receiver hears the other side\'s airfield radar as a burst of its 1,200 pulses a second each time the beam goes over (every 4.8 s), a new emitter alert first; its own side\'s nothing; the radar aircraft\'s high rate as a made tone each 10 s', () => {
  const s = bat({}, 5), p = jet(s, 'viper', 0, 500, 500, 3000, 200);
  const set = s.radarPlace('asr', 500, 20500, { team: 1, id: 'asr-red' }), mine = s.radarPlace('asr', 500, -15000, { team: 0, id: 'asr-blue' });
  const ev = [], nu = [];
  for (let i = 0; i < 64; i++) { s.time += B.every; M.step(s); keep(s, 'rwrPulse:' + p.id, ev); keep(s, 'rwrNew:' + p.id, nu); }
  const gaps = ev.slice(1).map((g, i) => g[0] - ev[i][0]), Pp = s.beeps.air.rwr.get(p.id + '|asr-red').P;
  say('20 km from the red airfield\'s radar at 3,000 m: ' + Pp.toFixed(1) + ' dBm on the beam\'s peak; ' + ev.length + ' bursts, every ' + gaps.map((g) => g.toFixed(2)).join(', ') + ' s, each ' + (ev[0][1] * 1000).toFixed(0) + ' ms of ' + ev[0][2] + ' Hz pulses (' + Math.round(ev[0][1] * ev[0][2]) + ' of them), ' + ev[0][5].toFixed(1) + ' dB; new-emitter alert ' + nu.length + ' tones, ' + (nu[0][0] - ev[0][0] - ev[0][1] / 2).toFixed(2) + ' s after the first');
  assert(ev.length >= 3 && gaps.every((g) => Math.abs(g - 4.8) < .05) && ev[0][2] === 1200 && ev[0][1] > .02 && ev[0][1] < .1, 'not the beam\'s passes');
  assert(nu.length === 3, 'one new-emitter alert');
  assert(!s.beeps.air.rwr.has(p.id + '|asr-blue'), 'its own side\'s radar sounded');
  /* the radar aircraft of the other side, 150 km off at 7,600 m: its 20.7, 23.9 and 27.3 kHz are past any headset */
  const w = s.aewStation({ x: 500, y: 150500, axis: Math.PI / 2, team: 1, id: 'aew-red', at: .1 }), tv = [];
  for (let i = 0; i < 100; i++) { s.time += B.every; M.step(s); keep(s, 'rwrTone:' + p.id, tv); }
  const tg = tv.slice(1).map((g, i) => g[0] - tv[i][0]);
  say('the red radar aircraft ' + (Math.hypot(w.p.x - p.x, w.p.y - p.y) / 1000).toFixed(0) + ' km off: ' + tv.length + ' tones, every ' + tg.map((g) => g.toFixed(2)).join(', ') + ' s, ' + tv[0][2].toFixed(0) + ' Hz for ' + (tv[0][1] * 1000).toFixed(0) + ' ms, ' + tv[0][5].toFixed(1) + ' dB');
  assert(tv.length >= 2 && tg.every((g) => Math.abs(g - 10) < .3) && Math.abs(tv[0][2] - 23967 / 16) < 30, 'the radar aircraft');
});

test('a missile warner sounds its falling sweep from the moment it declares the missile until the motor burns out; the Ka-52\'s its own interrupted tone; a transport has no warner', () => {
  const s = bat({}, 6); s.heatOn();
  const mk = (kind, x) => { const h = s.rotorMake(kind, 0, { x, y: 500, h: 40, speed: 40, angle: 0, state: 'ENROUTE', callsign: kind }); h.route = [{ x: 950, y: 500, h: 40 }]; return h; };
  const dap = mk('dap', 300), ka = mk('ka52', 500), lift = mk('h60', 700);
  const t = s.time, m = { id: 1, team: 1, born: t, K: { sustain: [30, 6] }, end: null, how: {}, sight: new Map() };
  for (const h of [dap, ka, lift]) { m.how[h.id] = h.type.role === 'gunship' ? 'warner' : 'eyes'; m.sight.set(h.id, t + .5); }
  s.heat.missiles.push(m);
  const ev = [], ek = [];
  for (let i = 0; i < 36; i++) { s.time += B.every; M.step(s); keep(s, 'mws:' + dap.id, ev); keep(s, 'mws:' + ka.id, ek); }
  const last = ev[ev.length - 1];
  say('the DAP: ' + ev.length + ' sweeps from ' + (ev[0][0] - t).toFixed(2) + ' s to ' + (last[0] - t).toFixed(2) + ' s, ' + ev[0][2].toFixed(0) + ' falling to ' + ev[0][3].toFixed(0) + ' Hz; the Ka-52: ' + ek.length + ' beeps of ' + ek[0][2].toFixed(0) + ' Hz, ' + (1 / (ek[1][0] - ek[0][0])).toFixed(1) + ' a second; the H-60 lift: ' + (s.beeps.byKey.get('mws:' + lift.id) ? 'a tone' : 'none'));
  assert(Math.abs(ev[0][0] - t - .5) < .01 && ev[0][3] < ev[0][2] && last[0] - t < 6 && last[0] - t > 4.5, 'the warner\'s span');
  assert(ek.length > 20 && !s.beeps.byKey.get('mws:' + lift.id), 'the Ka-52 or the lift');
});

test('the radar aircraft\'s consoles: a new track in an operator\'s sector rings his console, a threat closing on a controller\'s friendly his, once until it has come to half as near', () => {
  const CR = CinderAEWCrew, s = bat({}, 7), w = s.aewStation({ x: -150000, y: 500, axis: 0, team: 0, id: 'aew-blue', at: .1 });
  CR.step(s); s.time += 70;
  const front = CR.frontOf(s, w), at = (brg, R) => ({ x: w.p.x + Math.sin(brg) * R, y: w.p.y - Math.cos(brg) * R });
  const mkT = (tn, id, P, v) => Object.assign({ tn, rn: tn, born: s.time, prop: id, id, noticed: null, by: null, reported: false, decided: 0, lost: null, fx: P.x, fy: P.y, vx: v[0], vy: v[1], z: 6000 }, P);
  const F = mkT(2001, 'friend', at(front, 140000), [0, 0]), E = mkT(2002, 'hostile', { x: F.x + 30000, y: F.y }, [-220, 0]), N = mkT(2003, null, at(front + 1.2, 200000), [0, 0]);
  for (const T of [F, E, N]) w.mc.tracks.set(T.tn, T);
  tick(s, 1);
  const bk = (k) => s.beeps.byKey.get(k), news = ['s1', 's2', 's3'].map((k) => bk('aewNew:' + w.id + ':' + k)), th = bk('aewThreat:' + w.id + ':c1');
  say('new tracks rang ' + ['s1', 's2', 's3'].map((k, i) => k + ' ' + (news[i] ? news[i].ev.length / 2 : 0)).join(', ') + '; the threat 30 km from Control One\'s friend and closing: ' + (th ? th.ev.length + ' pulses, ' + th.ev[0][2].toFixed(0) + ' Hz, ' + (th.ev[th.ev.length - 1][0] - th.ev[0][0]).toFixed(2) + ' s' : 'nothing'));
  assert(news[0] && news[0].ev.length === 4 && news[2] && news[2].ev.length === 2 && !news[1], 'the sectors');
  assert(th && th.ev.length === 10, 'the threat burst');
  E.x = F.x + 20000; tick(s, 2); assert(bk('aewThreat:' + w.id + ':c1').ev.length === 10, 'warned again too soon');
  s.time += 61; E.x = F.x + 12000; tick(s, 1); assert(bk('aewThreat:' + w.id + ':c1').ev.length >= 10 && s.beeps.air.aew.get(w.id).threat.size === 1 && B.stats.air.aew >= 5, 'not again at half as near');
});

let fails = 0;
for (const [n, f] of tests) { try { f(); console.log('ok   ' + n); } catch (e) { fails++; console.log('FAIL ' + n + '\n     ' + (e && e.stack ? e.stack.split('\n').slice(0, 3).join('\n     ') : e)); } }
console.log(fails ? fails + ' failed' : 'all ' + tests.length + ' passed');
process.exit(fails ? 1 : 0);
