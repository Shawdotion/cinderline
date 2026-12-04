/* The ring 7.89 (the road network, piece 1): each city's ring motorway (ring.ts), laid in a window as a loop, its traffic
   kept round a rider (traffic.ts), ridden round. Shape and direction, not numbers.
   node tests/test-ring-789.cjs   (TREE=<dir> for another tree; about a minute) */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert = require('node:assert/strict'), path = require('node:path'), fs = require('node:fs');
const TREE = path.resolve(process.env.TREE || GAME);
for (const [, f] of fs.readFileSync(path.join(TREE, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require(path.join(TREE, f)); }
const S = CinderSim.Simulation, W = CinderWar, MW = W.motorwayModel, RG = W.ringModel;
let n = 0; const test = (name, f) => { f(); console.log('PASS ' + name); n++; };
const base = { aiProfile: 'tactical', mode: 'skirmish', scenario: 'none', compactLayout: '', mapSize: 3000, timeOfDay: 'day', weather: 'CLEAR', lighting: 'natural',
  environment: 'woodland', fires: 'off', drones: 0, squads: 1, armour: 'none', transport: 'none', fireSupport: 'none', groundPlace: 'ring', atlas: null };

test('Each city the motorway passes has a ring: closed on itself, no bend under the least radius, no grade over the most, between the city and the motorway, every road crossing it on a bridge or at a junction', () => {
  for (const seed of [2, 42]) {
    const map = W.mapOf(W.skirmishWorld(seed)), M = W.motorwayOf(map), R = W.ringsOf(map);
    assert(R.length >= 1, 'no ring in world ' + seed);
    for (const r of R) {
      const n = r.line.length, a = r.line[0], b = r.line[n - 1];
      assert(Math.hypot(a[0] - b[0], a[1] - b[1]) < 0.01 && r.loop, 'the ring round ' + r.city + ' does not close');
      let kmax = 0, gmax = 0, dmin = Infinity, dmax = 0;
      for (let i = 1; i < n; i++) {
        kmax = Math.max(kmax, Math.abs(r.kappa[i])); gmax = Math.max(gmax, Math.abs(r.z[i] - r.z[i - 1]) / (r.s[i] - r.s[i - 1]));
        const d = Math.hypot(r.line[i][0] - r.centre.x, r.line[i][1] - r.centre.y); dmin = Math.min(dmin, d); dmax = Math.max(dmax, d);
      }
      assert(1 / kmax >= MW.Rmin(), r.city + ': a bend of ' + (1 / kmax).toFixed(0) + ' m (least ' + MW.Rmin().toFixed(0) + ')');
      assert(gmax <= MW.grade + 1e-3, r.city + ': a grade of ' + (100 * gmax).toFixed(2) + ' %');
      assert(dmin > r.band[0] - 60 && dmax < r.band[1] + 60, r.city + ': out of its band, ' + dmin.toFixed(0) + '..' + dmax.toFixed(0));
      let pass = Infinity; for (const p of M.line) for (let i = 0; i < n; i += 10) pass = Math.min(pass, Math.hypot(p[0] - r.line[i][0], p[1] - r.line[i][1]));
      assert(pass > RG.clear * 0.8, r.city + ': ' + pass.toFixed(0) + ' m from the motorway');
      assert(r.crossings.every((c) => c.kind === 'over' || c.kind === 'junction' || c.kind === 'cut'), r.city + ': a crossing on the level');
    }
  }
});

test('The steady stream a flow gives: free traffic on the law\'s fast branch, a jam on its slow one, its density times its speed the flow', () => {
  const X = S.traffic, free = X.steady(900, false), jam = X.steady(1100, true);
  assert(free.v > jam.v && free.k < jam.k, 'free ' + JSON.stringify(free) + ' jam ' + JSON.stringify(jam));
  assert(Math.abs(free.k * free.v * 3600 - 900) < 1 && Math.abs(jam.k * jam.v * 3600 - 1100) < 1, 'k v is not the flow');
  assert(free.v > 25 && jam.v < 10, 'the branches the wrong way round');
});

S.settings = { ...base, traffic: 'none' };
const s0 = new S(2);
test('A window of 3 km on the ring lays it whole: one loop the ring\'s length, its crossings bridged, the motorway past it too', () => {
  const M = s0.motorway, R = W.ringsOf(W.mapOf(W.skirmishWorld(2)))[0];
  assert(M, 'no motorway in the window');
  const lp = M.stretches.filter((st) => st.loop);
  assert(lp.length === 1 && Math.abs(lp[0].loop - R.length) < 1, 'loops: ' + lp.map((st) => st.loop).join(', '));
  assert(M.stretches.some((st) => !st.loop), 'the motorway is not in the window');
  assert((s0.decks || []).length >= 2, 'decks: ' + (s0.decks || []).length);
});

S.settings = { ...base, traffic: 'light', ride: 'sportbike' };
const s = new S(2), v = s.ride && s.ride.v, TR = S.trafficModel;
let breakOff = false;
const log0 = s.log.bind(s);
s.log = function (t) { if (/BREAKING OFF|OPERATION COMPLETE/.test(String(t))) breakOff = true; return log0.apply(null, arguments); };
let far = 0, ridden = 0, last = null;
for (let i = 0; i < 30 * 110; i++) {
  s.step(1 / 30);
  const c = v.traffic;
  if (c && last != null) ridden += Math.abs(S.traffic.along(c.st, last, c.s));
  if (c) last = c.s;
  if (c && i % 30 === 0) for (const k of s._traffic.cars) if (k.loop && Math.abs(S.traffic.along(k.st, c.s, k.s)) > TR.bubble.half + TR.bubble.margin + 50) far++;
}
test('Riding the ring: round and on with no end to the road, its traffic kept round the rider and coming in at the bubble\'s edges, and no break-off ends a ride', () => {
  assert(v && v.traffic && v.traffic.st.loop, 'no ride on the loop');
  assert(ridden > 2000, 'ridden ' + ridden.toFixed(0) + ' m in 110 s');
  assert(far === 0, far + ' cars seen beyond the bubble');
  assert((TR.stats.bubbleIn || 0) > 5, 'came in at the edges: ' + TR.stats.bubbleIn);
  assert(!s.result && !breakOff, 'the ride was ended: ' + s.result + ' ' + s.endReason);
});
console.log(n + ' passed');
