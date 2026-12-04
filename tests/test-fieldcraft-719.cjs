/* Wings 7.19, fieldcraft: shapes and directions, each check printing what it measured.

   The country hides men the way country does (a hedge near the eye hides the field beyond it; a man lying in standing
   wheat is lost in it; a wood lets little through); the sky's light falls through the evening as the sun goes down and
   the night is dark with no moon; the eye sees a man walking in the open by day in about a second and loses him beyond
   its reach at night; the best come down where the untrained do and lie up for the dark, and get home more often; the
   whole of it the same each time, and the fights with no country or sky as they were.
   node tests/test-fieldcraft-719.cjs */
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert = require('node:assert/strict'), fs = require('node:fs');
for (const [, f] of fs.readFileSync(GAME + '/index.html', 'utf8').matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require('../game/' + f); }
require('../game/atlas-time.js');
const AM = CinderAirMen, AF = CinderAirFight, AG = CinderAirGround, AT = CinderAtlasTime, PI = Math.PI;
let n = 0; const test = (name, f) => { const t0 = Date.now(); f(); console.log('ok   ' + name + ' (' + ((Date.now() - t0) / 1000).toFixed(1) + ' s)'); n++; };
const SP = (id, side, skill, e, nn, psi, h, V) => ({ id, key: 'spitfire9c', side, skill, e, n: nn, psi, h, V: V || 95, throttle: 0.9 });
/* 'Down over their line' as the page has it: its country and its sky (wings-range.js FIGHTS.down) */
const COUNTRY = { seed: 7, e0: -2400, n0: -1600, e1: 1800, n1: 1600, cell: 180, month: 7 };
const DOWN = (skill, de, dn, plain) => ({ country: plain ? null : AG.make(COUNTRY), ground: plain ? () => 0 : undefined, datum: 0,
  sky: plain ? null : { lat: 50, lon: 24, t0: AT.t(2027, 7, 6, 19, 0, 2), cloud: 0 },
  units: [Object.assign(SP('Blue', 1, skill, 700 + de, 60 + dn, -PI / 2, 600, 95), { afire: 1 })],
  men: [0, 1, 2, 3, 4, 5].map((i) => ({ id: 'Red rifleman ' + (i + 1), kit: 'rifle', side: 0, skill: 1, e: -640 + 14 * i, n: 150 + 6 * (i % 2) }))
    .concat([0, 1].map((i) => ({ id: 'Red gunner ' + (i + 1), kit: 'mg', side: 0, skill: 1, e: 10 + 12 * i, n: -330 })),
      [0, 1, 2, 3, 4, 5].map((i) => ({ id: 'Blue rifleman ' + (i + 1), kit: 'rifle', side: 1, skill: 1, e: -1350 + 12 * i, n: -20 + 8 * (i % 2) }))) });
const runTo = (f, secs) => { let end = null; AF.run(f, secs, (g) => { const a = g.airmen && g.airmen[0]; if (end == null && a && /safe|captured|dead/.test(a.state)) end = g.t; }); return end; };

test('A hedge near the eye hides the field beyond it; a man lying in standing wheat is lost in it; a wood lets little through', () => {
  const C = AG.make(COUNTRY), D = AG.make(COUNTRY), eye = (e, nn) => C.heightAt(e, nn) + 1.6;
  /* the riflemen's post: the hedge 17 m north of it, and a man standing 260 m beyond */
  const hedge = C.sight(-640, 150, eye(-640, 150), -577, 402, 1.75).vis;
  /* a wheat field near the gunners: standing, then lying, at its middle, seen from 120 m inside the same field's line */
  const W = C.fields.find((f) => f.kind === 'wheat' && Math.hypot(f.ce - 10, f.cn + 330) < 400);
  const e0 = W.ce + 60, standing = C.sight(e0, W.cn, eye(e0, W.cn), W.ce, W.cn, 1.75).vis, lying = C.sight(e0, W.cn, eye(e0, W.cn), W.ce, W.cn, 0.5).vis;
  const Wd = C.fields.find((f) => f.wood && Math.hypot(f.ce - 10, f.cn + 330) < 600), wood = C.sight(Wd.ce + 60, Wd.cn, eye(Wd.ce + 60, Wd.cn), Wd.ce, Wd.cn, 1.75);
  console.log('     behind the hedge ' + hedge.toFixed(2) + '; in wheat standing ' + standing.toFixed(2) + ', lying ' + lying.toFixed(2) + '; 60 m into a wood, what the leaves let through ' + wood.trans.toFixed(3) + '; the same seed, the same country: ' + (JSON.stringify(C.fields.map((f) => f.kind)) === JSON.stringify(D.fields.map((f) => f.kind))));
  assert(hedge === 0 && standing > 0.3 && standing < 0.6 && lying === 0 && wood.trans < 0.1 && JSON.stringify(C.edges.map((E) => E.hedge)) === JSON.stringify(D.edges.map((E) => E.hedge)));
});

test('The evening\'s light falls as the sun goes down, the night with no moon is dark, and the moon\'s light is by its phase', () => {
  const f = { t: 0, sky: { lat: 50, lon: 24, t0: AT.t(2027, 7, 6, 19, 0, 2), cloud: 0 } }, at = (h) => { f.t = h * 3600; f.light = null; return AM.light(f); };
  const L19 = at(0), L2130 = at(2.5), L2300 = at(4), full = AM.moonLux(90, 1), half = AM.moonLux(90, 0.5);
  console.log('     19:00 ' + L19.lux.toFixed(0) + ' lux, level ' + L19.level.toFixed(2) + '; 21:30 ' + L2130.lux.toFixed(2) + ' lux, level ' + L2130.level.toFixed(2) + '; 23:00 ' + L2300.lux.toFixed(4) + ' lux, level ' + L2300.level.toFixed(2) + '; a full moon overhead ' + full.toFixed(3) + ' lux, a half ' + half.toFixed(3));
  assert(L19.level === 1 && L2130.level > 0.4 && L2130.level < 0.6 && L2300.level < 0.29 && full > 0.25 && full < 0.28 && half / full > 0.06 && half / full < 0.12);
});

test('By day a man walking in the open is seen in about a second at 150 m; lying still at 40 m takes a few; at night beyond 140 m he is not seen', () => {
  const sure = (f, consp, ht, d) => { let c = 0, t = 0; while (c < 0.9 && t < 60) { c = AM.look(f, c, 1, 0, 0, 1.6, d, 0, ht, consp, 0.5); t += 0.5; } return t; };
  const day = { t: 0 }, night = { t: 0, sky: { lat: 50, lon: 24, t0: AT.t(2027, 7, 6, 23, 0, 2) } };
  const w = sure(day, 1.3, 1.75, 150), s = sure(day, 0.22, 0.5, 40), wn = sure(night, 1.3, 1.75, 150), wn2 = sure(night, 1.3, 1.75, 100);
  console.log('     day: walking at 150 m seen in ' + w + ' s, lying still at 40 m in ' + s + ' s; night: walking at 150 m ' + (wn >= 60 ? 'never' : wn + ' s') + ', at 100 m ' + wn2 + ' s');
  assert(w <= 1.5 && s > w && s <= 4 && wn >= 60 && wn2 < 60 && wn2 > w);
});

test('Down at the same place, the best lies up for the dark and the untrained does not; the same each time; a fight with no country is day', () => {
  /* (each skill's aircraft started so that he comes down where the best does at no offset) */
  const best = AF.make(DOWN(3, 300, 0)), endB = runTo(best, 14400), logB = best.log.filter((l) => /pilot/.test(l.who)).map((l) => l.what);
  const again = AF.make(DOWN(3, 300, 0)); runTo(again, 14400);
  const green = AF.make(DOWN(0, 1001, 82)), endG = runTo(green, 14400), logG = green.log.filter((l) => /pilot/.test(l.who)).map((l) => l.what);
  const plain = AF.make(DOWN(2, 0, 0, true)); AF.run(plain, 30);
  const lay = logB.some((w) => /lies up/.test(w)), dark = logB.some((w) => /in the dark/.test(w)), green0 = logG.some((w) => /lies up/.test(w));
  console.log('     the best: ' + best.airmen[0].state + ' at ' + (endB / 60).toFixed(0) + ' min, lay up ' + lay + ', went on in the dark ' + dark + '; the untrained, down within ' + Math.round(Math.hypot(green.airmen[0].land.e - best.airmen[0].land.e, green.airmen[0].land.n - best.airmen[0].land.n)) + ' m of him: ' + green.airmen[0].state + ' at ' + (endG / 60).toFixed(0) + ' min, lay up ' + green0 + '; again: ' + (JSON.stringify(best.log) === JSON.stringify(again.log) ? 'the same' : 'different') + '; with no country the light ' + AM.light(plain).level);
  assert(lay && dark && !green0 && best.airmen[0].state === 'safe' && JSON.stringify(best.log) === JSON.stringify(again.log) && AM.light(plain).level === 1);
});

console.log(n + ' checks passed');
