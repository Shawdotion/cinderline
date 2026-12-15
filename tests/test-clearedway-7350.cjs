/* By the cleared way 7.350: shapes and directions. At the base in winter the people's ways are priced by the snow as it
   lies (places.ts placePathIn, by trail.ts TR.wayCost), so a way keeps to the roads and paths the field has cleared
   where the blind one cut across the snow beside them; and a man on skis going straight along his way keeps every point
   of it (oversnow.ts slopeTrack), where he dropped one two metres early, a gate's jamb among them. That the bearers then
   reach the casualty helicopter is test-airbase-723.cjs's own check.  node tests/test-clearedway-7350.cjs */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert = require('node:assert/strict'), fs = require('node:fs');
const base = GAME + '/';
for (const [, f] of fs.readFileSync(base + 'index.html', 'utf8').matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require(base + f); }
require(base + 'portraits.js');
const S = CinderSim.Simulation, C = globalThis.CinderCampaign, PM = S.placeModel, TR = S.trailModel, SK = S.snowKitModel;
if (C && C.exerciseModel) C.exerciseModel.simulate = false;
if (C && C.wingModel) C.wingModel.simulate = false;
let n = 0; const ok = (name, fn) => { fn(); n++; console.log('ok  ', name); };

/* ---- a skier's way keeps its points while he goes straight ---- */
ok('going straight on his skis he keeps a point of his way he has all but reached; on a skin track he lets it go', () => {
  const flat = { heightAt: () => 0 }, hold = { hold: .3, down: .3 };
  const man = () => ({ x: 0, y: 0, path: [{ x: 1.2, y: 0 }, { x: 1.2, y: 30 }], _zig: null });
  const a = man();
  assert.equal(S.slopeTrack(flat, a, hold, false), null, 'on flat ground he goes straight along his way');
  assert.equal(a.path.length, 2, 'the corner 1.2 m ahead is still on his way');
  /* a slope of 1 in 2 up his way, steeper than he holds: a track is begun, and on it the points he is all but at are
     behind him, as they were */
  const hill = { heightAt: (x, y) => .5 * y }, b = { x: 0, y: 0, path: [{ x: 0, y: 1.2 }, { x: 0, y: 30 }], _zig: null };
  assert.ok(S.slopeTrack(hill, b, hold, false), 'a slope steeper than he holds is climbed by a track across it');
  S.slopeTrack(hill, b, hold, false);
  assert.equal(b.path.length, 1, 'on his track the near point is let go');
});

/* ---- the base in winter ---- */
const c = C.newCampaign({ seed: 11, strength: 64, vehicles: 3 }); S.settings = C.placeSettings(c, 'base', { hour: 12.4 });
const s = new S(4949); s.setAutoplay(true);
const PL = s.place, pad = PL.field.medPad, ward = PL.rooms.ward, price = TR.wayCost(s, null, true);
const along = (a, pts, f) => { let T = 0, p = a; for (const q of pts) { const d = Math.hypot(q.x - p.x, q.y - p.y), k = Math.max(1, Math.ceil(d / .25)); for (let i = 0; i < k; i++) { const t = (i + .5) / k; T += d / k * f(p.x + (q.x - p.x) * t, p.y + (q.y - p.y) * t); } p = q; } return T; };
const len = (a, p) => along(a, p, () => 1), inSnow = (a, p) => along(a, p, (x, y) => S.snowFieldAt(s.snow, x, y) > SK.bare ? 1 : 0), cost = (a, p) => along(a, p, (x, y) => 1 + price(x, y));
const way = (on, a, b) => { PM.snowWays.on = on; try { return s.placePath(a, b); } finally { PM.snowWays.on = true; } };

ok('snow lies at the base, and a metre of it is priced as the battle prices it: more than a metre of cleared road', () => {
  assert.ok(price, 'the trail model prices a way where snow lies');
  /* the path the field clears to its casualty pad, off the gate road; and the open ground beside it */
  const road = { x: pad.x, y: pad.y - 30 }, beside = { x: pad.x - 14, y: pad.y - 30 };
  const Dr = S.snowFieldAt(s.snow, road.x, road.y), Db = S.snowFieldAt(s.snow, beside.x, beside.y);
  console.log('  the path to the pad: ' + Dr.toFixed(2) + ' m of snow, a metre costs ' + (1 + price(road.x, road.y)).toFixed(2) + '; beside it ' + Db.toFixed(2) + ' m, a metre costs ' + (1 + price(beside.x, beside.y)).toFixed(2));
  assert.ok(Dr < SK.bare && Db > .15, 'the path is cleared and snow lies beside it');
  assert.ok(price(road.x, road.y) < .05 && price(beside.x, beside.y) > 1, 'the path costs its length; the snow beside it more than twice that');
});

ok('the way from the ward to the casualty pad keeps to cleared ground: far less snow, less to walk it, a longer line', () => {
  const a = { x: ward.cx, y: ward.cy }, b = { x: pad.x + .8, y: pad.y - 5 };
  const blind = way(false, a, b), by = way(true, a, b);
  assert.ok(blind.length > 1 && by.length > 1, 'both ways are found');
  const B = { len: len(a, blind), snow: inSnow(a, blind), cost: cost(a, blind) }, P = { len: len(a, by), snow: inSnow(a, by), cost: cost(a, by) };
  console.log('  blind to the snow: ' + B.len.toFixed(0) + ' m, ' + B.snow.toFixed(0) + ' m of it in snow, walked as ' + B.cost.toFixed(0) + ' m of road');
  console.log('  by the snow:       ' + P.len.toFixed(0) + ' m, ' + P.snow.toFixed(0) + ' m of it in snow, walked as ' + P.cost.toFixed(0) + ' m of road');
  assert.ok(P.snow < B.snow * .5, 'less than half the snow: ' + P.snow.toFixed(1) + ' against ' + B.snow.toFixed(1));
  assert.ok(P.cost < B.cost, 'and less to walk');
  assert.ok(P.len >= B.len - .5, 'by a line no shorter');
});

ok('a long way is still found in every precinct, and none goes through anything solid', () => {
  for (const pr of PL.precincts) {
    const a = { x: pr.x0 + 12, y: pr.y0 + 12 }, b = { x: pr.x1 - 12, y: pr.y1 - 12 };
    const by = s.placePathIn(pr, a, b);
    assert.ok(by.length > 1, 'a way across ' + pr.key);
    let p = a;
    for (const q of by.slice(0, -1)) {
      for (const o of s.objects) {
        if (!(o.hp > 0) || o.editorRemoved || (o.z || 0) > 1.8 || o.w < 1 || o.d < 1) continue;
        const k = Math.max(1, Math.ceil(Math.hypot(q.x - p.x, q.y - p.y) / .5));
        for (let i = 1; i < k; i++) { const x = p.x + (q.x - p.x) * i / k, y = p.y + (q.y - p.y) * i / k; assert.ok(!(Math.abs(x - o.x) < o.w / 2 - .3 && Math.abs(y - o.y) < o.d / 2 - .3), 'the way across ' + pr.key + ' goes through ' + (o.placeProp || o.fixture || 'a solid') + ' at ' + x.toFixed(1) + ', ' + y.toFixed(1)); }
      }
      p = q;
    }
  }
});

console.log(n + ' passed');
