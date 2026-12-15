/* Off the strip 7.356: where the crash tender waits while its crew wind a cable in, on the base's winter day, when the
   grass by the reels will not bear it (src/airbase.ts reelWay). With nothing on the link nearest the reels it goes up
   that link to the reels' own line, as it did. With aircraft held on that link it waits on the taxiway beside the
   link's mouth, off the runway's strip and clear of them, and comes to it from the reel's side; before, it went up the
   link past them and stood inside the strip with them at its back, and its only way off when the cable was wound in
   was along the runway to the next link. (The day itself, both emergencies to their end and the runway given back
   inside the check's time, is cable 7.24's long check: notes/updates/UPDATE-OFFSTRIP-7356.md.)

   And a jet bound for the cable is not cleared to land while the crash crew are still with another (landingClear).

   Shape and direction, not golden numbers. (An older game folder, TREE=<it>, lends no way to the tests.)
   node tests/test-offstrip-7356.cjs */
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert = require('node:assert/strict'), path = require('node:path'), fs = require('node:fs');
const TREE = path.resolve(process.env.TREE || GAME);
for (const [, f] of fs.readFileSync(path.join(TREE, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require(path.join(TREE, f)); }
require(path.join(TREE, 'portraits.js'));
const S = CinderSim.Simulation, C = globalThis.CinderCampaign, AB = S.airbaseModel;
if (C && C.exerciseModel) C.exerciseModel.simulate = false;
if (C && C.wingModel) C.wingModel.simulate = false;
let n = 0; const test = (name, f) => { f(); console.log('PASS ' + name); n++; };

/* the cable day's field (test-cable-724), a second of it run so that the tender has its wheels on the ground */
const c = C.newCampaign({ seed: 11, strength: 64, vehicles: 3 }); S.settings = C.placeSettings(c, 'base', { hour: 13.6 });
const s = new S(4949); s.setAutoplay(true);
for (let i = 0; i < 30; i++) s.step(1 / 30);
const AIR = s.airbase, v = AIR.tenders[0].v, d = AIR.runway.dir, R = AB.runway, T = AB.taxiway;
const strip = (q) => Math.abs(q.y - R.y) < AB.hold - 4;
const tw = AB.trial && AB.trial.reelWay;
assert.ok(tw, 'the field lends the tests the tender\'s way to a reel');

for (const g of AIR.cables) {
  const reel = { x: g.x - d * 8, y: g.y + g.half + 6 };
  const [L, lx] = AB.links.slice().sort((a, b) => Math.abs(a[1] - reel.x) - Math.abs(b[1] - reel.x))[0];
  test('cable ' + g.id + ', link ' + L + ' free: up the link to the reels\' line, as before', () => {
    const { way, walk } = tw(s, v, reel), end = way[way.length - 1];
    assert.ok(walk && !walk.aside, 'its crew walk from the link: ' + JSON.stringify(walk));
    assert.ok(Math.abs(end.x - lx) < T.w / 2 && strip(end), 'it stops on the link inside the strip: ' + end.x.toFixed(1) + ',' + end.y.toFixed(1));
  });
  test('cable ' + g.id + ', two jets held on link ' + L + ': it waits on the taxiway beside the link, off the strip, clear of them', () => {
    const [a, b] = AIR.jets, was = [a, b].map((p) => ({ x: p.x, y: p.y, phase: p.base.phase }));
    a.x = lx; a.y = R.y + AB.hold; a.base.phase = 'hold';             /* at the holding point */
    b.x = lx - 1.4; b.y = T.y - 8; b.base.phase = 'taxiout';          /* behind her, at the link's mouth */
    try {
      const { way, walk } = tw(s, v, reel), end = way[way.length - 1];
      assert.ok(walk && walk.aside, 'its crew walk from beside the link: ' + JSON.stringify(walk));
      assert.ok(Math.abs(end.y - T.y) < 3 && !strip(end), 'on the taxiway, off the strip: ' + end.x.toFixed(1) + ',' + end.y.toFixed(1));
      for (const p of [a, b]) assert.ok(Math.hypot(end.x - p.x, end.y - p.y) >= 22, 'clear of ' + p.callsign + ' by her span and its room: ' + Math.hypot(end.x - p.x, end.y - p.y).toFixed(1) + ' m');
      /* (and its last 60 m come along the taxiway from the reel's side, not past them through the link's mouth) */
      const near = way.filter((q) => Math.hypot(q.x - end.x, q.y - end.y) < 60);
      for (const q of near) for (const p of [a, b]) assert.ok(Math.hypot(q.x - p.x, q.y - p.y) >= 20, 'it comes to its place without passing ' + p.callsign + ': ' + q.x.toFixed(1) + ',' + q.y.toFixed(1));
      say('waits at', end.x.toFixed(1) + ',' + end.y.toFixed(1), '| the reel', reel.x.toFixed(1) + ',' + reel.y.toFixed(1), Math.hypot(end.x - reel.x, end.y - reel.y).toFixed(0), 'm off');
    } finally { [a, b].forEach((p, i) => { p.x = was[i].x; p.y = was[i].y; p.base.phase = was[i].phase; }); }
  });
}
test('a jet with no brakes is kept in the air while the crash crew are still with another, and cleared when they are free', () => {
  const [a, b] = AIR.jets, was = { fault: b.base.fault, freed: b.base.freed, crash: AIR.crash, closed: AIR.runway.closed };
  b.base.fault = 'hydraulics'; b.base.freed = false; AIR.runway.closed = null;
  try {
    AIR.crash = { p: a, state: 'home', men: [], pilot: null };
    assert.equal(AB.trial.landingClear(s, b), false, 'not while they drive home from the last one');
    AIR.crash = null;
    assert.equal(AB.trial.landingClear(s, b), true, 'and cleared to land when they are free');
  } finally { b.base.fault = was.fault; b.base.freed = was.freed; AIR.crash = was.crash; AIR.runway.closed = was.closed; }
});
function say(...a) { console.log('     ' + a.join(' ')); }
console.log(n + ' passed');
