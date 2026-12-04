/* At the consoles 7.106: each console its man's own picture (aew-consoles.ts), the crew's hands at their work (headset.ts,
   aew-crew.ts BY HAND), and their bodies riding the aircraft's motion (wings.ts feltAt, aboard.ts rideStep, aew-crew.ts
   THE RIDE). Shape and direction, not golden numbers.

   THE CONSOLES: no two of the mission consoles' pictures are set alike; the three operators' sectors part the circle
     between them; each controller's picture is about his own friendly; the officer's queue gives the crew's own rule; the
     technician's three rates leave less range blind at two of them than any one leaves alone.
   BY HAND: every mission man's call on the intercom is said once his hand has the press-to-talk down; a longer travel of
     the cursor takes a longer hook (Fitts's law); the officer types the identities he gives; a controller warns his
     friendly of a threat closing within 40 km on the control net, in the battle's own radio traffic.
   THE RIDE (a marked test bed for the rough air: the sky's turbulence over 4 km forced to EDR 0.3): in the sky as it is
     the crew sit all but still; in rough air what their seats feel and how far they sway rise many times over, and their
     hooks take longer. */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert = require('node:assert/strict'), fs = require('node:fs');
const base = GAME + '/';
for (const [, f] of fs.readFileSync(base + 'index.html', 'utf8').matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require(base + f); }
require(base + 'portraits.js');
require(base + 'aew-consoles.js');
const S = CinderSim.Simulation, RD = CinderRadar, AF = S.airframeModel, CR = CinderAEWCrew, CON = CinderAEWConsoles, SKY = CinderSky, T = CinderAtlasTime;
const C = globalThis.CinderCampaign; if (C && C.exerciseModel) C.exerciseModel.simulate = false; if (C && C.wingModel) C.wingModel.simulate = false;
const DEG = Math.PI / 180, KM = 1000;
let n = 0; const test = (name, f) => { f(); console.log('PASS ' + name); n++; };
const say = (...a) => console.log('     ' + a.join(' '));
const sd = (L) => { const m = L.reduce((x, y) => x + y, 0) / L.length; return Math.sqrt(L.reduce((x, y) => x + (y - m) * (y - m), 0) / L.length); };

/* A battle placed on the atlas with the radar aircraft on station over it and five aircraft flown straight by hand (as
   test-crew-7102's bed): [name, team, x km, y km, height, heading deg, speed, model] */
const BED = [['E1', 1, 120, -40, 60, 270, 240, 'flanker'], ['E2', 1, 160, 30, 7000, 260, 230, 'flanker'], ['F1', 0, -60, -80, 8000, 180, 200, 'viper'],
  ['F2', 0, -60, 80, 8000, 0, 200, 'viper'], ['E3', 1, -30, -60, 3000, 240, 220, 'flanker']];
function bed(seed, secs) {
  S.settings = { aiProfile: 'tactical', timeOfDay: 'day', weather: 'CLEAR', fires: 'off', drones: 0, factions: ['coalition', 'federation'], environment: 'woodland', mode: 'skirmish', mapSize: 400, squads: 2, fireSupport: 'none',
    atlas: { where: { lat: 52.26, lon: 26.94 }, when: { t: T.t(1, 11, 19, 12) } } };
  const s = new S(seed); s.setAutoplay(true); for (let i = 0; i < 3; i++) s.step(1 / 30);
  s.groundKindAt = () => 'loam';
  const w = s.aewStation({ x: -150000, y: 200, axis: 0, legs: 60000, team: 0, id: 'aew-blue', at: .12 });
  AF.echo.big = RD.ECHO.transport;
  s.aircraft = s.aircraft || [];
  const bd = BED.map(([nm, team, xk, yk, hz, hd, sp, model]) => { const h = hd * DEG, p = { id: 'bed-' + nm, name: nm, team, x: xk * KM, y: yk * KM, z: hz, angle: h - Math.PI / 2, pitch: 0, roll: 0, model, fm: { vx: Math.sin(h) * sp, vy: -Math.cos(h) * sp, vz: 0 } }; s.aircraft.push(p); return p; });
  const log = [], rec = { s, w, log, ride: {} };
  const hs0 = S.prototype.handsStart;
  S.prototype.handsStart = function (u, act, arg) { const T1 = hs0.call(this, u, act, arg); if (u && u.aboardAew && T1 > 0) log.push({ t: this.time, act, who: u.id, T: T1, D: arg && arg.D, skill: arg && arg.skill, shake: arg && arg.shake }); return T1; };
  let rt = s.time, ct = s.time;
  const t1 = s.time + secs;
  try {
    while (s.time < t1) {
      const dt = 1 / 30; s.time += dt;
      CinderAEW.fly(s, dt); CR.rideStep(s, dt);
      for (const p of bd) { p.x += p.fm.vx * dt; p.y += p.fm.vy * dt; }
      if (s.time - rt >= .05) { rt = s.time; RD.scan(s, s.radar, s.time); }
      if (s.time - ct >= .1) { ct = s.time; CR.step(s); }
      s.handsAdvance();
      for (const c of w.crew || []) { const R = c.ride; if (!R) continue; const a = rec.ride[c.key] || (rec.ride[c.key] = { f: [], ph: [] }); a.f.push(R.fu); a.ph.push(R.ph); }
    }
  } finally { S.prototype.handsStart = hs0; }
  return rec;
}

const A = bed(2, 240);

test('the consoles: each set as its man works, the sectors part the circle, the controllers on their own friendlies', () => {
  const { s, w } = A;
  const keys = ['mc', 'so', 's1', 's2', 's3', 'sc', 'c1', 'c2', 'comms', 'tech'];
  const sig = keys.map((k) => { const V = CON.view(s, w, k, 'main'); return V.kind === 'sd' ? [V.kind, Math.round(V.cx / 1000), Math.round(V.cy / 1000), Math.round(V.half / 1000), V.sector ? V.sector.map((a) => Math.round(a / DEG)).join(':') : '-'].join(',') : V.kind; });
  say('the ten pictures: ' + keys.map((k, i) => k + ' ' + sig[i]).join(' | '));
  assert.equal(new Set(sig).size, keys.length, 'no two consoles set alike');
  const sec = ['s1', 's2', 's3'].map((k) => CON.view(s, w, k, 'main').sector), width = sec.reduce((a, q) => a + (q[1] - q[0]), 0);
  assert.ok(Math.abs(width - 2 * Math.PI) < 1e-6, 'the three sectors go round once between them');
  const fr = CR.friendsOf(w);
  assert.ok(fr.length >= 2, 'two friendlies to look after');
  for (const [k, i] of [['c1', 0], ['c2', 1]]) { const V = CON.view(s, w, k, 'main'); assert.ok(Math.hypot(V.cx - fr[i].x, V.cy - fr[i].y) < 1, k + ' centred on his own friendly'); }
  const tech = CON.blindOf(w.set.K);
  say('blind: ' + tech.rates.map((q) => (q.share * 100).toFixed(1) + '%').join(', ') + ' at each rate alone; ' + (tech.two * 100).toFixed(1) + '% at two of three');
  assert.ok(tech.two < Math.min(...tech.rates.map((q) => q.share)), 'three rates leave less blind at two of them than any one alone');
  assert.equal(CON.aspectOf({ x: 0, y: 0, vx: 0, vy: 200 }, 0, 10000), CR.aspectOf({ x: 0, y: 0, vx: 0, vy: 200 }, 0, 10000), 'the screen\'s aspect is the crew\'s');
});

test('by hand: calls keyed, hooks by Fitts\'s law, identities typed, a controller warns his friendly on the net', () => {
  const { s, w, log } = A, X = s.aewCrew(w.id);
  const mission = new Set(w.crew.filter((c) => c.st.desk !== 'flight').map((c) => c.unit));
  const lines = X.log.filter((r) => mission.has(r.from));
  const keyed = lines.filter((r) => log.some((e) => e.act === 'ptt' && e.who === r.from && e.t <= r.time - S.headsetModel.key + 1e-6 && r.time - e.t < 3));
  say(keyed.length + ' of ' + lines.length + ' mission calls said after a hand on the press-to-talk');
  assert.ok(lines.length >= 5 && keyed.length === lines.length, 'every call keyed by hand first');
  const H = S.headsetModel, near = H.rollT({ D: .03, skill: .6 }), far = H.rollT({ D: .2, skill: .6 }), shaken = H.rollT({ D: .2, skill: .6, shake: 1 });
  say('a hook\'s roll: 30 mm ' + near.toFixed(2) + ' s, 200 mm ' + far.toFixed(2) + ' s, 200 mm shaken at 1 m/s^2 ' + shaken.toFixed(2) + ' s; on the bed ' + log.filter((e) => e.act === 'hook').map((e) => (e.D * 1000).toFixed(0) + ' mm ' + e.T.toFixed(2) + ' s').join(', '));
  assert.ok(near < far && far < shaken, 'further and shakier is slower');
  assert.ok(log.some((e) => e.act === 'keys'), 'the officer types the identities');
  const net = (s.radioLog || []).filter((r) => String(r.net).startsWith('AEW CONTROL'));
  say(net.length + ' warnings on the control net: ' + net.slice(0, 2).map((r) => r.text).join(' | '));
  assert.ok(net.length >= 1 && /bearing \d{3}, \d+ kilometres/.test(net[0].text), 'a threat called with its bearing and range');
  assert.ok(log.some((e) => e.act === 'select'), 'the net selected on his panel by hand');
});

test('the ride: still in the sky as it is, shaken in rough air (a marked test bed), and slower at the trackball', () => {
  const calm = A.ride, felt0 = sd(calm.s1.f), sway0 = sd(calm.s1.ph) / DEG;
  const r0 = SKY.read; SKY.read = function (c, h) { const a = r0.apply(this, arguments); if (h - c.site.elev > 4000 && a.edr < .3) a.edr = .3; return a; };
  let B; try { B = bed(2, 120); } finally { SKY.read = r0; }
  const felt1 = sd(B.ride.s1.f), sway1 = sd(B.ride.s1.ph) / DEG;
  say('Surveillance One\'s seat: felt ' + felt0.toFixed(3) + ' -> ' + felt1.toFixed(3) + ' m/s^2 about its mean, his side sway ' + sway0.toFixed(3) + ' -> ' + sway1.toFixed(3) + ' deg');
  assert.ok(felt0 < .1 && sway0 < .2, 'the sky as it is at 7.6 km: all but still');
  assert.ok(felt1 > 5 * felt0 && sway1 > 3 * sway0, 'rough air shakes him');
  /* each hook in rough air: the shake his own ride gave his hand, and the time it cost over the same roll held still */
  const H = S.headsetModel, hooks = B.log.filter((e) => e.act === 'hook'), cost = hooks.map((e) => H.rollT({ D: e.D, skill: e.skill, shake: e.shake }) - H.rollT({ D: e.D, skill: e.skill }));
  say('rough-air hooks: shake ' + hooks.map((e) => (e.shake || 0).toFixed(2)).join(', ') + ' m/s^2 from each man\'s ride; each slower by ' + cost.map((c) => c.toFixed(3)).join(', ') + ' s');
  assert.ok(hooks.length >= 2 && hooks.every((e) => e.shake > .1) && cost.every((c) => c > 0), 'a shaken hand is slower on the ball');
});

test('aboard: a man of the crew is able in his seat while the aircraft flies, and not when it is gone', () => {
  const { s, w } = A, u = s.unitById(w.crew[3].unit);
  assert.equal(S.aboardAble(s, u), true);
  w.gone = true; assert.equal(S.aboardAble(s, u), false); w.gone = false;
});
console.log(n + ' passed');
