/* The crew 7.102: the radar aircraft's IFF (src/radar.ts), its mission computer and its crew at work (src/aew-crew.ts).

   Shape and direction, not golden numbers.

   IFF: our own aircraft's transponder answers our challenge and an enemy's never does; a crew that set the wrong code
   answers wrongly; the reply, one way, comes back from a small aircraft at a range where its echo is lost.
   THE CREW: thirteen soldiers of the battle, each with his person, the mission crew schooled as such.
   AT WORK (a marked test bed): every aircraft is noticed and named by the day's rules (friends by their IFF, a fast or
   low aircraft from beyond the battle hostile, one of ours with its IFF off unknown), each hostile acknowledged by the
   commander, and one man talks on the intercom at a time.
   TIRING: a man loses his edge over his time in the seat, and his glance slows with it. */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert = require('node:assert/strict'), fs = require('node:fs');
const base = GAME + '/';
for (const [, f] of fs.readFileSync(base + 'index.html', 'utf8').matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require(base + f); }
require(base + 'portraits.js');
const S = CinderSim.Simulation, RD = CinderRadar, RM = S.radarModel, AF = S.airframeModel, CR = CinderAEWCrew, C = globalThis.CinderCampaign;
if (C && C.exerciseModel) C.exerciseModel.simulate = false;
if (C && C.wingModel) C.wingModel.simulate = false;
const DEG = Math.PI / 180, KM = 1000;
let n = 0; const test = (name, f) => { f(); console.log('PASS ' + name); n++; };
const say = (...a) => console.log('     ' + a.join(' '));
const skirmish = (seed) => { S.settings = { aiProfile: 'tactical', timeOfDay: 'day', weather: 'CLEAR', fires: 'off', drones: 0, factions: ['coalition', 'federation'], environment: 'woodland', mode: 'skirmish', mapSize: 400, squads: 2, fireSupport: 'none' }; const s = new S(seed); s.setAutoplay(true); for (let i = 0; i < 3; i++) s.step(1 / 30); return s; };
let k = 0;
const tg = (x, y, z, hd, sp, team, echo) => ({ id: 'iff' + (++k), kind: 'jet', x, y, z, yaw: hd, pitch: 0, roll: 0, v: [Math.cos(hd) * sp, Math.sin(hd) * sp, 0], echo: echo || AF.echo.viper, hub: 0, squawk: null, em: false,
  iffSide: team, iffOn: true, iffSet: true });

test('IFF: ours answer, theirs never; a wrong code answers wrongly; the reply comes back where the echo is lost', () => {
  const s = skirmish(4); s.groundKindAt = () => 'loam';
  const w = s.aewStation({ x: 0, y: 0, axis: 0, team: 0, at: .1 }), set = w.set;
  const ours = [], theirs = [];
  for (let i = 0; i < 40; i++) { ours.push(RD.look(s, s.radar, set, tg(150000 + i * 300, 0, 3000, Math.PI, 200, 0), s.time + i * 10, [])); theirs.push(RD.look(s, s.radar, set, tg(150000 + i * 300, 0, 3000, Math.PI, 200, 1), s.time + i * 10, [])); }
  const ok = ours.filter((r) => r.iff === 'valid').length, bad = theirs.filter((r) => r.iff).length;
  say('at 150 km: our fighter answered ' + ok + ' of 40 challenges, theirs ' + bad + ' of 40');
  assert.ok(ok >= 32 && bad === 0, 'ours answer about 95 times in a hundred, theirs never');
  const wrong = tg(150000, 0, 3000, Math.PI, 200, 0); wrong.iffSet = false;
  assert.equal(RD.look(s, s.radar, set, wrong, s.time, []).iff, 'invalid', 'a crew that set the wrong code answers wrongly');
  /* a small friendly drone-sized echo far out: the radar loses it, the challenge still gets its answer */
  const small = tg(330000, 0, 3000, Math.PI, 200, 0, { nose: .05, beam: .05, tail: .05, below: .05, above: .05 });
  let echo = 0, reply = 0; for (let i = 0; i < 20; i++) { const r = RD.look(s, s.radar, set, small, s.time + i * 10, []); if (r.det) echo++; if (r.iff === 'valid') reply++; }
  say('a 0.05 m^2 friend at 330 km: echo seen ' + echo + ' of 20, IFF answered ' + reply + ' of 20 (one way, R^2, against the echo\'s two ways, R^4)');
  assert.ok(echo <= 2 && reply >= 15, 'the reply outranges the echo');
});

test('the crew: thirteen soldiers of the battle, each his own person, the mission crew schooled as such', () => {
  const s = skirmish(5), w = s.aewStation({ x: -150000, y: 0, axis: 0, team: 0, at: .1 });
  CR.step(s);
  const X = s.aewCrew(w.id);
  assert.equal(X.crew.length, 13);
  const units = X.crew.map((c) => s.unitById ? s.unitById(c.unit) : null).filter(Boolean);
  say('made ' + units.length + ' soldiers, kept off the field: ' + units.every((u) => u.alive === false && u.editorRemoved && u.aboardAew === w.id));
  assert.equal(units.length, 13, 'each a soldier');
  assert.ok(units.every((u) => u.alive === false && u.editorRemoved && u.aboardAew === w.id), 'seated aboard, off the field');
  const names = new Set(X.crew.map((c) => c.name)); assert.equal(names.size, 13, 'each his own name');
  const ops = w.crew.filter((c) => c.st.trade === 'mission'), obs = ops.reduce((a, c) => a + c.person.skills.observation, 0) / ops.length;
  say('the mission crew\'s observation ' + obs.toFixed(2) + ' (the trade\'s 0.72)');
  assert.ok(Math.abs(obs - .72) < .08 && ops.every((c) => c.person.trade === 'Airborne mission crew'), 'schooled as such crews are');
});

test('at work: every aircraft found and named by the rules, each hostile acknowledged, one man on the loop at a time', () => {
  const s = skirmish(2); s.groundKindAt = () => 'loam';
  const w = s.aewStation({ x: -150000, y: 200, axis: 0, legs: 60000, team: 0, id: 'aew-blue', at: .12 });
  AF.echo.big = RD.ECHO.transport;
  /* a marked test bed: aircraft flown straight by hand. [team, x km, y km, height, heading deg, speed, model, iff off] */
  const BED = [['E1', 1, 120, -40, 60, 270, 240, 'flanker'], ['E2', 1, 160, 30, 7000, 260, 230, 'flanker'], ['F1', 0, -60, -80, 8000, 180, 200, 'viper'],
    ['F2', 0, -60, 80, 8000, 0, 200, 'viper'], ['T1', 0, -200, 40, 6000, 90, 140, 'big'], ['U1', 0, -100, -20, 3000, 90, 180, 'hornet', true]];
  s.aircraft = s.aircraft || [];
  const bed = BED.map(([nm, team, xk, yk, hz, hd, sp, model, off]) => { const h = hd * DEG, p = { id: 'bed-' + nm, name: nm, team, x: xk * KM, y: yk * KM, z: hz, angle: h - Math.PI / 2, pitch: 0, roll: 0, model, fm: { vx: Math.sin(h) * sp, vy: -Math.cos(h) * sp, vz: 0 } }; if (off) p.af = { owner: p, eng: {}, lost: null }; s.aircraft.push(p); return p; });
  let rt = s.time, ct = s.time; const t1 = s.time + 240;
  while (s.time < t1) { const dt = 1 / 30; s.time += dt; CinderAEW.fly(s, dt); for (const p of bed) { p.x += p.fm.vx * dt; p.y += p.fm.vy * dt; } if (s.time - rt >= .05) { rt = s.time; RD.scan(s, s.radar, s.time); } if (s.time - ct >= .1) { ct = s.time; CR.step(s); } if (s.handsAdvance) s.handsAdvance(); }
  const X = s.aewCrew('aew-blue'), want = { E1: 'hostile', E2: 'hostile', F1: 'friend', F2: 'friend', T1: 'friend', U1: 'unknown' };
  const got = {};
  for (const p of bed) { const T = X.tracks.reduce((b, q) => { const d = Math.hypot(q.x - p.x, q.y - p.y); return d < b.d ? { d, q } : b; }, { d: 1e9, q: null }); got[p.name] = T.q && T.d < 6000 ? T.q.id : null; }
  say('named: ' + Object.entries(got).map(([k2, v]) => k2 + ' ' + v).join(', '));
  for (const k2 in want) assert.equal(got[k2], want[k2], k2 + ' named ' + want[k2]);
  const hostiles = X.tracks.filter((T) => T.id === 'hostile').map((T) => String(T.tn));
  const acked = hostiles.filter((tn) => X.log.some((r) => r.fromKey === 'mc' && r.text.includes('Copy hostile ' + tn)));
  say('the commander acknowledged ' + acked.length + ' of ' + hostiles.length + ' hostiles; ' + X.log.length + ' calls');
  assert.equal(acked.length, hostiles.length, 'every hostile acknowledged');
  const said = X.log.slice().sort((a, b) => a.time - b.time);
  for (let i = 1; i < said.length; i++) assert.ok(said[i].time >= said[i - 1].time + said[i - 1].seconds - 1e-6, 'one man on the loop at a time');
});

test('tiring: a man loses his edge over his time in the seat, and his glance slows with it', () => {
  const c = { seatAt: 0 }, a0 = CR.alertOf(c, 0), a30 = CR.alertOf(c, 1800), a60 = CR.alertOf(c, 3600), a120 = CR.alertOf(c, 7200);
  say('alertness ' + [a0, a30, a60, a120].map((v) => v.toFixed(2)).join(' -> ') + ' at 0, 30, 60, 120 min');
  assert.ok(a0 === 1 && a30 < a0 && a60 < a30 && a120 < a60 && a120 > .65, 'falls, most in the first half hour');
});
console.log(n + ' passed');
