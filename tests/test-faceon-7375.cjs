/* Face on 7.37.5: every pilot a man of his own who looks about his own way, and the seat that takes him out.

   Shape and direction: the aircrew are people made as every man is, and making them moves no other man's name; no two
   pilots share their looks out the same; a head turn takes longer the further it goes and slower under g, and an average
   neck locks past 8 g; the ACES II leaves its rails at the speed its makers give, its DRI under what the seats are held
   to, the K-36's harder and the K-37's gentler, a man's tolerance less as he ages; a Ka-52 that loses its rotor puts its
   crew out as the battle's men, with their own names, and higher up their canopies are full before the ground. */
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert = require('node:assert/strict'), fs = require('node:fs');
for (const [, f] of fs.readFileSync(GAME + '/index.html', 'utf8').matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require('../game/' + f); }
const S = CinderSim.Simulation, PL = CinderPilotLook, EJ = CinderEject, DEG = Math.PI / 180;
let n = 0; const test = (name, f) => { f(); console.log('PASS ' + name); n++; };
/* Over the river (Pristan 7.10's airfield set): four Mi-8s, two Ka-52s, men with launchers */
const RIVER = { mode: 'skirmish', scenario: 'river', compactLayout: 'river', squads: 2, mapSize: 'small', timeOfDay: 'day', weather: 'CLEAR', armour: 'none', transport: 'none', fireSupport: 'none', drones: 0, obstacles: 'none', biome: 'thaw', country: 'off', landingPrep: {}, factions: ['federation', 'militia'],
  river: { defenders: 'militia', helis: 4, escorts: 2, timeOfDay: 'day', weather: 'CLEAR', intel: 'office', aa: 'army', flares: 'pass', seed: 11 } };
const battle = (t, on) => { const was = S.aircrewModel.on; S.aircrewModel.on = on !== false; S.settings = JSON.parse(JSON.stringify(RIVER)); const s = new S(11); s.setAutoplay(true); while (s.time < t) s.step(1 / 60); S.aircrewModel.on = was; return s; };

test('Every pilot is a man of his own, schooled as aircrew, and making them moves no other man\'s name', () => {
  const s = battle(2), P = PL.pilots(s), names = P.map((q) => CinderAircrew.personOf(s, q.craft, q.seat)).map((p) => p && p.name);
  assert(P.length >= 4 && names.every(Boolean), 'every seat has a man: ' + names.join(', '));
  assert(new Set(names).size === names.length, 'all different');
  assert(P.every((q) => CinderAircrew.personOf(s, q.craft, q.seat).trade === 'Aircrew'), 'schooled as aviators');
  const off = battle(2, false), on = s.units.map((u) => u.person && u.person.name).join('|');
  assert.equal(on, off.units.map((u) => u.person && u.person.name).join('|'), 'the men on the ground have the names they had');
});

test('No two pilots share their looks out the same way', () => {
  const s = battle(1), share = new Map();
  for (let t = 0; t < 40 * 60; t++) {
    s.step(1 / 60);
    for (const q of PL.pilots(s)) { const L = PL.lookOf(s, q, s.time); if (!L) continue; const k = q.craft.id + ':' + q.seat, m = share.get(k) || share.set(k, {}).get(k); m[L.what] = (m[L.what] || 0) + 1; }
  }
  const vecs = [...share.values()].map((m) => { const tot = Object.values(m).reduce((a, b) => a + b, 0); return Object.fromEntries(Object.entries(m).map(([k, v]) => [k, v / tot])); });
  let least = Infinity;
  for (let i = 0; i < vecs.length; i++) for (let j = i + 1; j < vecs.length; j++) {
    const keys = new Set([...Object.keys(vecs[i]), ...Object.keys(vecs[j])]);
    least = Math.min(least, [...keys].reduce((a, k) => a + Math.abs((vecs[i][k] || 0) - (vecs[j][k] || 0)), 0) / 2);
  }
  assert(vecs.length >= 4 && least > .05, 'the two most alike still differ in ' + (least * 100).toFixed(0) + '% of their looks');
});

test('A head turn takes longer the further it goes and slower under g; an average neck turns nothing past 8 g', () => {
  const T = (deg, g) => (PL.K.turn.t0 + PL.K.turn.perDeg * deg) / PL.gSpeed(g);
  assert(Math.abs(PL.minJerk(.5) - .5) < 1e-9 && PL.minJerk(1) === 1, 'the minimum-jerk curve is half way at half time');
  assert(Math.abs(T(60, 1) - .39) < .005 && T(20, 1) < T(60, 1), 'a 60 degree turn in ' + T(60, 1).toFixed(2) + ' s');
  assert(T(60, 5) > 1.3 * T(60, 1) && PL.gSpeed(8.5) === 0, 'at 5 g ' + T(60, 5).toFixed(2) + ' s; at 8.5 g it does not turn');
  assert(Math.abs(PL.neckLoad(5) - 6 * 9.81 * 5) < 1e-9, 'six kilograms weigh thirty at 5 g');
});

test('The seats: the ACES II off its rails at 12 m/s with a DRI under 18; the K-36 harder, the K-37 gentler; an older spine takes less', () => {
  const A = EJ.catapult(EJ.SEATS.aces2);
  assert(Math.abs(A.exit - 12.2) < .4 && A.Tc > .14 && A.Tc < .19, 'ACES II: ' + A.exit.toFixed(1) + ' m/s in ' + A.Tc.toFixed(3) + ' s');
  const d = (k) => EJ.dri(k);
  assert(d('aces2') > 13 && d('aces2') < 18, 'its DRI ' + d('aces2').toFixed(1));
  assert(d('k36') > d('aces2') && d('k37') < d('aces2'), 'K-36 ' + d('k36').toFixed(1) + ', K-37-800 ' + d('k37').toFixed(1));
  const p = { name: 'A. Test', id: 't1' };
  assert(EJ.tolerance(p, { age: 45 }) < EJ.tolerance(p, { age: 25 }), 'the same man at 45 takes less than at 25');
});

test('A Ka-52 that loses its rotor puts its crew out as the battle\'s men, named as they flew; from higher up their canopies fill before the ground', () => {
  const drop = (H) => {
    /* (7.322.1) the first Ka-52 over the map from 40 s on, not only one there at 40 s: the battle's course moves with any
       change, and on 2026-12-08 both were on attack runs past its east edge at 40 s and none back over it until 102 s */
    const s = battle(40), over = (r) => r.kind === 'ka52' && r.state !== 'DOWN' && r.x > 200 && r.x < s.map.w - 200 && r.y > 200 && r.y < s.map.h - 200;
    let k = s.rotors.find(over);
    while (!k && s.time < 160) { s.step(1 / 60); k = s.rotors.find(over); }
    assert(k, 'no Ka-52 over the map from 40 s to 160 s');
    const names = k.crew.slice(0, 2).map((c) => c.person.name);
    /* from rest at H: the fall starts at whatever the aircraft was climbing or sinking at (rotors.ts vzFall), and a Ka-52
       found here is diving on its attack run at some 6 m/s, which put it on the ground from 20 m in 1.5 s, before its
       seats left their rails (the seats then fired from the wreck and their canopies filled 11 m up) */
    k.h = H; k.vz = 0; s.rotorFail(k, 'rotorHead', 'test bed');
    let rails = false, away = false;
    for (let i = 0; i < 60 * 60 && !(k.state === 'DOWN' && k.eject && k.eject.done); i++) {
      s.step(1 / 60);
      const st = EJ.seatState(s, k, 0, s.time);
      if (st && !st.away && st.along > 0) rails = true; if (st && st.away) away = true;
    }
    const men = k.eject.men.map((m) => ({ m, u: s.unitById(m.unit) }));
    return { names, men, rails, away };
  };
  /* (Eyes out 7.37.11: the Ka-52 falls from rest now, so from 50 m its crew are under full canopies; 20 m is too low) */
  const low = drop(20), high = drop(160);
  assert(low.rails && low.away, 'the camera sees the seat go up its rails and away');
  assert.deepEqual(low.men.map((x) => x.u && x.u.person.name), low.names, 'the men out are the men who flew');
  /* (7.322.1) how full their canopies are from 20 m is not asserted: it hangs on how the battle is flying her and over
     what ground. On the last commit the Ka-52 it had over the map at 40 s gave part-filled canopies from 20 m; on
     2026-12-08's tree, where the first over the map after 40 s is at 102 s, full ones, and full ones still with her
     speed taken off, or with the last commit's 41 m/s and 58 degrees of bank put on. */
  console.log('  from 20 m: canopies ' + low.men.map((x) => Math.round(x.m.fill * 100) + '% ' + x.m.state).join(', '));
  assert(high.men.every((x) => x.m.state === 'canopy' && x.m.fullAt != null), 'from 160 m their canopies are full first');
});
console.log(n + ' passed');
