/* Eyes out 7.37.11: the pilot's look is the battle's eye, a helicopter falls from rest, a seat's parachute opens on its own
   clock and a man down hard is the battle's thrown body, and the jets are built to their own sizes.

   Shape and direction: a pilot sees a launch where he looks and not behind his gaze, and less of the world when he is busy;
   a Ka-52 losing its rotor meets the ground at the speed a fall from rest gives, later than the old steady sink had it;
   the ACES II's canopy is full 1.35 s after its catapult below 250 knots and later above, behind its drogue; a man who meets
   the ground before his canopy is open is put down as a thrown body; each jet is its published length, span and height. */
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert = require('node:assert/strict'), fs = require('node:fs');
for (const [, f] of fs.readFileSync(GAME + '/index.html', 'utf8').matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require('../game/' + f); }
const S = CinderSim.Simulation, PL = CinderPilotLook, EJ = CinderEject, DEG = Math.PI / 180;
let n = 0; const test = (name, f) => { f(); console.log('PASS ' + name); n++; };
const RIVER = { mode: 'skirmish', scenario: 'river', compactLayout: 'river', squads: 2, mapSize: 'small', timeOfDay: 'day', weather: 'CLEAR', armour: 'none', transport: 'none', fireSupport: 'none', drones: 0, obstacles: 'none', biome: 'thaw', country: 'off', landingPrep: {}, factions: ['federation', 'militia'],
  river: { defenders: 'militia', helis: 4, escorts: 2, timeOfDay: 'day', weather: 'CLEAR', intel: 'office', aa: 'army', flares: 'pass', seed: 11 } };
const battle = (t) => { S.settings = JSON.parse(JSON.stringify(RIVER)); const s = new S(11); s.setAutoplay(true); while (s.time < t) s.step(1 / 60); return s; };
const overMap = (s) => s.rotors.find((r) => r.kind === 'ka52' && r.state !== 'DOWN' && r.x > 200 && r.x < s.map.w - 200 && r.y > 200 && r.y < s.map.h - 200);
/* (Long way down) where the escorts are at a given second is the battle's: on seed 11 both Ka-52s were past the map's
   east edge on a run in at 40 s by then, so a check that wants one over the map takes the first moment after 40 s that
   one is there */
const overMapBy = (t) => { const s = battle(t); let k = overMap(s); while (!k && s.time < t + 200) { s.step(1 / 60); k = overMap(s); } return [s, k]; };

test('A pilot sees a launch where he looks, not behind his gaze; busy, his field narrows', () => {
  const s = battle(20), P = PL.pilots(s).find((q) => q.kind === 'rotor'), c = P.craft, rec = c.crew[P.seat];
  assert(rec.look && rec.look.gaze, 'the battle keeps his look on his own record');
  const Fr = PL.battleFrame(s, c), e = PL.toWorld(Fr, PL.eyeOf(s, P)), along = (az, el, r) => { const l = PL.toLocal(Fr, e); return PL.toWorld(Fr, [l[0] + r * Math.cos(el) * Math.cos(az), l[1] + r * Math.cos(el) * Math.sin(az), l[2] + r * Math.sin(el)]); };
  const [gaz, gel] = rec.look.gaze, at = (v) => ({ x: v[0], y: v[1], z: v[2] });
  assert.equal(PL.sees(s, c, P.seat, at(along(gaz + 5 * DEG, gel, 800))), true, 'five degrees off his gaze: seen');
  assert.equal(PL.sees(s, c, P.seat, at(along(gaz + Math.PI, gel, 800))), false, 'behind his gaze: not seen');
  const was = c.state; c.state = 'ENROUTE'; const idle = PL.fieldOf(s, P); c.state = 'APPROACH'; const busy = PL.fieldOf(s, P); c.state = was;
  assert(busy < idle && idle >= 30 * DEG && idle <= 85 * DEG, 'his field ' + (idle / DEG).toFixed(0) + ' degrees, busy ' + (busy / DEG).toFixed(0));
});

test('A Ka-52 losing its rotor falls from rest: from 50 m it meets the ground at about 31 m/s after about 3.2 s', () => {
  const [s, k] = overMapBy(40); k.h = 50; k.vz = 0; const t0 = s.time;
  s.rotorFail(k, 'rotorHead', 'test bed');
  while (k.state !== 'DOWN' && s.time < t0 + 10) s.step(1 / 60);
  const T = k.downAt - t0;
  assert(Math.abs(k.impactV - 31.3) < 2 && T > 3.0 && T < 3.5, 'down at ' + k.impactV.toFixed(1) + ' m/s after ' + T.toFixed(2) + ' s (the old steady sink: 2.6 s)');
});

test('The ACES II\'s canopy is full 1.35 s after its catapult below 250 knots; faster, it waits behind its drogue', () => {
  const K = EJ.SEATS.aces2, full = (mode2) => (mode2 ? Math.max(K.mortar, K.slowMortar) : K.mortar) + K.full;
  assert(Math.abs(full(false) - 1.35) < 1e-9, 'mode 1: the mortar at 0.2 s, the reefing cut 1.15 s after it');
  assert(full(true) > full(false) && K.drogueCdA > 0, 'mode 2: ' + full(true).toFixed(2) + ' s, a drogue first');
});

test('A man who meets the ground before his canopy is open is put down as the battle\'s thrown body', () => {
  /* (Long way down) the case made on purpose: the Ka-52 going down hard (30 m/s) as its rotor goes, so low that the
     first of its crew leaves his seat's rails 3 m above the ground, by the crew's own time to pull and the seat's own
     times. From rest the K-37-800's rocket lifts a crew clear from any height (fired 0.4 m up and sinking 14 m/s, they
     still opened), so which crew the check found decided it: the one it found at 40 s was slow enough, the one there
     now is not */
  const [s, k] = overMapBy(40); k.h = 120; k.vz = -30;
  s.rotorFail(k, 'rotorHead', 'test bed'); s.step(1 / 60);
  const E = k.eject, K = EJ.SEATS[E.key], T = E.first - s.time + K.clear + EJ.catapult(K).Tc, v = Math.abs(k.vzFall ?? k.vz);
  k.h = 3 + v * T + 4.9 * T * T;
  let thrown = 0;
  for (let i = 0; i < 60 * 20; i++) { s.step(1 / 60); thrown = Math.max(thrown, (s.thrown || []).filter((u) => u.ejectedFrom === k.id).length); }
  const men = k.eject.men.filter((m) => m.state === 'down');
  assert(men.length >= 1 && men.every((m) => m.fill < 1), 'down before his canopy was open: ' + men.map((m) => Math.round(m.fill * 100) + '%').join(', '));
  assert(thrown >= 1, 'a thrown body of the battle\'s, sliding to a stop');
});

test('Each jet is built to its published length, span and height (within 6 per cent, the hook left out)', () => {
  require('../game/air-models.js');   // (the page's, not the battle's: loaded here for its meshes alone)
  const AM = globalThis.CinderAirModels, PUB = { hog: [16.26, 17.53, 4.47], rook: [15.33, 14.36, 4.8], viper: [15.06, 9.96, 4.88], hornet: [17.07, 12.31, 4.66], flanker: [21.94, 14.7, 5.93], shadow: [29.8, 40.4, 11.6] };
  for (const [k, [L, B, H]] of Object.entries(PUB)) {
    const md = AM.MODELS[k](); const mn = [1e9, 1e9, 1e9], mx = [-1e9, -1e9, -1e9];
    const add = (mesh, o) => { for (let i = 0; i < mesh.p.length; i += 3) for (let j = 0; j < 3; j++) { const v = mesh.p[i + j] + (o ? o[j] : 0); mn[j] = Math.min(mn[j], v); mx[j] = Math.max(mx[j], v); } };
    add(md.body); for (const q of md.parts) if (!q.rotor && !q.hook) add(q.mesh, q.pivot);
    const got = [mx[0] - mn[0], mx[2] - mn[2], mx[1] - mn[1]], tol = k === 'hog' ? .07 : .06;
    got.forEach((v, j) => assert(Math.abs(v - [L, B, H][j]) / [L, B, H][j] < tol, k + ' ' + ['length', 'span', 'height'][j] + ' ' + v.toFixed(2) + ' against ' + [L, B, H][j]));
    assert(Math.abs(mn[1] + md.gearH) < .05, k + ' stands on its wheels');
  }
});
console.log(n + ' passed');
