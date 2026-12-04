/* Wings 7.18, the silk: shapes and directions, each check printing what it measured.

   A man falls at about 55 m/s and comes down under a full canopy at about 6.5; the faster he falls when he pulls, the
   harder the canopy's opening pulls him up; a pilot hit as he decides stays with his aircraft; a burning ship's crew go
   out on their static lines and open gently; a pilot down among the enemy is taken or gets home, the men going out for
   him on their feet; the whole of it the same each time.
   node tests/test-silk-718.cjs */
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert = require('node:assert/strict'), fs = require('node:fs');
for (const [, f] of fs.readFileSync(GAME + '/index.html', 'utf8').matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require('../game/' + f); }
const AM = CinderAirMen, AF = CinderAirFight, PI = Math.PI;
let n = 0; const test = (name, f) => { const t0 = Date.now(); f(); console.log('ok   ' + name + ' (' + ((Date.now() - t0) / 1000).toFixed(1) + ' s)'); n++; };
const SP = (id, side, skill, e, nn, psi, h, V) => ({ id, key: 'spitfire9c', side, skill, e, n: nn, psi, h, V: V || 95, throttle: 0.9 });
const SH = (id, side, skill, e, nn, psi, h, V) => ({ id, key: 'airshipArmed', side, skill, e, n: nn, psi, h, V: V || 20, throttle: 1 });
/* a man's speed after falling `secs` at sea level, by drag area (and the canopy filled by `fill` of it) */
function fallFor(secs, CdA, v0) { const q = { n: 0, e: 0, d: -3000, vn: 0, ve: 0, vd: v0 || 0 }, f = { datum: -2950 }; let g = 0; for (let k = 0; k < secs * 60; k++) g = Math.max(g, AM.fall(q, CdA, AM.KIT.seat.m, 1 / 60, f)); return { v: q.vd, g }; }
/* the canopy's opening from a fall at v0, its peak pull in g */
function opening(v0) {
  const K = AM.KIT.seat, CdA0 = K.Cd0 * PI * K.D * K.D / 4, q = { n: 0, e: 0, d: -3000, vn: 0, ve: 0, vd: v0 }, f = { datum: -2950 };
  let s = 0, peak = 0;
  for (let k = 0; k < 600; k++) { const x = Math.min(1, s / (K.nf * K.D)); peak = Math.max(peak, AM.fall(q, AM.MAN.CdA + CdA0 * x * x, K.m, 1 / 60, f)); s += Math.hypot(q.vn, q.ve, q.vd) / 60; }
  return { peak, v: q.vd };
}
const DOWN = () => ({ ground: () => 0, datum: 0, units: [Object.assign(SP('Blue', 1, 2, 700, 60, -PI / 2, 600, 95), { afire: 1 })],
  men: [0, 1, 2, 3, 4, 5].map((i) => ({ id: 'Red rifleman ' + (i + 1), kit: 'rifle', side: 0, skill: 1, e: -640 + 14 * i, n: 150 + 6 * (i % 2) }))
    .concat([0, 1].map((i) => ({ id: 'Red gunner ' + (i + 1), kit: 'mg', side: 0, skill: 1, e: 10 + 12 * i, n: -330 })),
      [0, 1, 2, 3, 4, 5].map((i) => ({ id: 'Blue rifleman ' + (i + 1), kit: 'rifle', side: 1, skill: 1, e: -1350 + 12 * i, n: -20 + 8 * (i % 2) }))) });

test('A man falls at 50 to 60 m/s tumbling, and comes down at 6 to 7 m/s under a full 24 ft canopy', () => {
  const K = AM.KIT.seat, free = fallFor(30, AM.MAN.CdA).v, under = fallFor(30, AM.MAN.CdA + K.Cd0 * PI * K.D * K.D / 4, 50).v;
  console.log('     ' + free.toFixed(1) + ' m/s falling, ' + under.toFixed(2) + ' m/s under his canopy');
  assert(free > 50 && free < 60 && under > 6 && under < 7);
});

test('The faster he falls when the canopy fills, the harder it pulls: its shock rises with his speed', () => {
  const a = opening(30), b = opening(60);
  console.log('     at 30 m/s ' + a.peak.toFixed(1) + ' g, at 60 m/s ' + b.peak.toFixed(1) + ' g');
  assert(b.peak > a.peak * 1.8 && b.peak < 15);
});

test('A pilot struck as he decides to go stays with his aircraft; one alive and lost gets out and lands', () => {
  const f = AF.run(AF.make({ ground: () => 0, datum: 0, units: [SP('Red', 0, 3, -1300, -300, PI / 2, 1500), SP('Blue', 1, 0, 1300, 300, -PI / 2, 1600)] }), 240);
  const hit = f.log.find((l) => l.who === 'Blue' && /pilot was hit/.test(l.what)), out = (f.airmen || []).filter((a) => a.from === 'Blue');
  const g = AF.run(AF.make(DOWN()), 200), p = g.airmen[0];
  console.log('     dogfight: Blue\'s pilot hit at ' + (hit ? hit.t : '-') + ' s, men out of Blue ' + out.length + '; burning Spitfire: ' + p.id + ' lands at ' + p.landV.toFixed(1) + ' m/s');
  assert(hit && out.length === 0 && p.landV < 8);
});

test('A burning ship\'s crew go out one by one on static lines, and their canopies open gently', () => {
  /* (Installed 7.167) the ship opens the scene alight, as the burning Spitfire's scene does: what is tested is her crew's
     going out, not who wins the fight. Since the propellers' tips meet their Mach number the two Spitfires are slower
     into her, and her gunners shoot both down before either sets her alight) */
  const f = AF.run(AF.make({ ground: () => 0, datum: 0, units: [SP('Red 1', 0, 2, -3000, -700, PI / 2, 1100), SP('Red 2', 0, 2, -3000, 700, PI / 2, 1150), Object.assign(SH('The ship', 1, 1, 0, 0, 0, 900), { afire: 1 })] }), 230);
  const crew = (f.airmen || []).filter((a) => a.role === 'crew'), open = crew.filter((a) => a.state !== 'falling'), peak = Math.max(...crew.map((a) => a.peakG));
  console.log('     ' + crew.length + ' of her crew out, ' + open.length + ' under open canopies, the hardest opening ' + peak.toFixed(1) + ' g');
  assert(crew.length >= 6 && open.length === crew.length && peak < 3);
});

test('Down among the enemy he is taken or gets home, and the men who go out for him walk there; the same each time', () => {
  const f = AF.run(AF.make(DOWN()), 1200), p = f.airmen[0], g = AF.run(AF.make(DOWN()), 1200);
  const moved = f.men.filter((m) => /Red gunner/.test(m.id) && Math.hypot(m.n + 330, m.e - 10) > 50).length;
  console.log('     ' + p.id + ' ' + p.state + ' at ' + Math.round(p.n) + ' n ' + Math.round(p.e) + ' e; Red gunners gone out ' + moved + '; again: ' + g.airmen[0].state + ', logs ' + (JSON.stringify(f.log) === JSON.stringify(g.log) ? 'the same' : 'different'));
  assert((p.state === 'safe' || p.state === 'captured') && moved >= 1 && JSON.stringify(f.log) === JSON.stringify(g.log));
});

console.log(n + ' checks passed');
