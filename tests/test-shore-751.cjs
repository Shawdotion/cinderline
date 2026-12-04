/* Ship to shore 7.51: a landing's bombardment and the destroyers after the lift are real ships of the battle off the
   beach: afloat on a sea floor that runs on down past the map's edge, firing their own guns at points ashore, spotted as
   the land artillery's observer spots, their shells meeting the battle's solids, their danger to our own men their own
   spread.

   Shape and direction: that the floor falls 1 in 100 past the map and a destroyer 1.8 km out floats and makes way; that
   her gunnery officer moves her aim back by 0.85 of the miss he reads and fires for effect within three corrections; that
   her shells burst on the concrete they meet; that our men short of a position on her line check her fire on it and men
   beside it, out of her spread, do not; that with the ships off the landing keeps its own figures; and that the page's
   changed scripts compile. */
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert = require('node:assert/strict');
const fs = require('node:fs'), vm = require('node:vm');
let n = 0; function test(name, f) { f(); console.log('PASS ' + name); n++; }
for (const [, f] of fs.readFileSync(GAME + '/index.html', 'utf8').matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require('../game/' + f); }
const S = CinderSim.Simulation, G = S.gunneryModel;
const run = (s, secs) => { for (let i = 0; i < Math.round(secs * 30) && !s.result; i++) s.step(1 / 30); };
function landing(seed, prep) {
  S.settings = { aiProfile: 'tactical', timeOfDay: 'day', weather: 'CLEAR', lighting: 'natural', environment: 'urban', squads: 6, mapSize: 240,
    armour: 'none', transport: 'none', fireSupport: 'mortars', mode: 'skirmish', scenario: 'landing', compactLayout: 'beach', fires: 'off', landingPrep: prep || {} };
  const s = new S(seed); s.setAutoplay(true); return s;
}
const ashore = (s, u, at) => { const c = s.landing.craft.find((c) => c.men.includes(u.id)); if (c) { c.men = c.men.filter((i) => i !== u.id); s.leaveCraft(u, c); } u.x = at.x; u.y = at.y; u.landedAt = s.time; u.path = []; return u; };

test('Past the map the sea floor falls 1 in 100, and a destroyer 1.8 km out floats on it and makes way', () => {
  const s = landing(46, { recon: true });
  run(s, 1);
  const v = s.landing.navy && s.landing.navy[0] && s.landing.navy[0].v, y = v.y;
  assert.ok(v && v.ship, 'a destroyer off the beach');
  const d1 = s.seaDepth(-1000, y), d2 = s.seaDepth(-2000, y);
  assert.ok(Math.abs(d2 - d1 - 10) < 0.5, 'the floor 1 km further out is ' + (d2 - d1).toFixed(2) + ' m deeper');
  assert.ok(Math.abs(s.groundBeyond(-1500, y) + s.seaDepth(-1500, y)) < 1e-6, 'the ground past the map is the floor the sea stands on');
  const x0 = v.x, y0 = v.y;
  run(s, 60);
  const moved = Math.hypot(v.x - x0, v.y - y0);
  assert.ok(moved > 30, 'she made ' + moved.toFixed(0) + ' m in a minute at 2 knots');
  assert.ok(s.seaDepth(v.x, v.y) > 12, 'with ' + s.seaDepth(v.x, v.y).toFixed(1) + ' m of water under her');
});

test('Her gunnery officer moves her aim back by 0.85 of the miss he reads, and fires for effect within three corrections', () => {
  const s = landing(47, {});
  run(s, 1);
  const v = s.landing.navy[0].v, B = v.battery;
  B.hold = true;
  const T0 = s.shoreMission(v, { x: 150, y: v.y, every: 4, spread: 30, name: 'a point' });
  B.hold = true;
  const ux = (T0.x - v.x) / Math.hypot(T0.x - v.x, T0.y - v.y), uy = (T0.y - v.y) / Math.hypot(T0.x - v.x, T0.y - v.y);
  const over = [{ x: T0.x + 40 * ux, y: T0.y + 40 * uy }];
  G.judgeShore(s, v, B, { order: { mission: T0.id }, salvo: 1 }, over);
  assert.ok(B.spot.off < -34 + 15 && B.spot.off > -34 - 15, 'read 40 m over, her aim brought back ' + (-B.spot.off).toFixed(1) + ' m');
  assert.equal(B.spot.state, 'ranging', 'still ranging after one correction of 40 m');
  G.judgeShore(s, v, B, { order: { mission: T0.id }, salvo: 2 }, over);
  G.judgeShore(s, v, B, { order: { mission: T0.id }, salvo: 3 }, over);
  assert.equal(B.spot.state, 'effect', 'firing for effect after three corrections');
  /* her solution to a point 11 m up a bluff comes down within a metre of it, laid as much higher as 11 m is at 1,960 m
     (it was laid at -2690 mils, or out of range) */
  const sea = G.solve(s, null, 'dp', [0, 0, 6], [0, 0, 0], { x: 1960, y: 0, z: 0 }, { x: 0, y: 0, z: 0 }), up = G.solve(s, null, 'dp', [0, 0, 6], [0, 0, 0], { x: 1960, y: 0, z: 11 }, { x: 0, y: 0, z: 0 });
  assert.ok(up && Math.abs(up.miss) < 1, 'laid on a point 11 m up, her shell comes down ' + (up ? up.miss.toFixed(2) : '-') + ' m from it');
  assert.ok(Math.abs((up.e - sea.e) - Math.atan(11 / 1960)) < 0.6e-3, 'laid ' + ((up.e - sea.e) * 1000).toFixed(2) + ' mils higher for 11 m at 1,960 m');
});

test('Her shells burst on the concrete they meet', () => {
  const s = landing(46, { recon: true });
  const L = [];
  G.onLanded = (sim, o) => L.push({ x: o.x, y: o.y, z: o.z, struck: o.struck });
  try { run(s, 25); } finally { G.onLanded = null; }
  const hits = L.filter((f) => f.struck != null && f.struck !== true);
  assert.ok(hits.length > 0, 'of ' + L.length + ' shells none met a solid');
  const solids = s.solids();
  for (const f of hits) {
    const o = solids.find((q) => q.id === f.struck);
    if (!o || o.w == null) continue;
    assert.ok(Math.abs(f.x - o.x) <= o.w / 2 + 0.7 && Math.abs(f.y - o.y) <= o.d / 2 + 0.7, 'a shell that met ' + o.material + ' burst ' + Math.hypot(f.x - o.x, f.y - o.y).toFixed(1) + ' m from it');
  }
});

test('Our men short of a position on her line check her fire on it; beside it, out of her spread, they do not', () => {
  const s = landing(5, { recon: true });
  for (const w of s.landing.waves) w.at = 1e9;
  s.landing.bombard.done = true;
  run(s, 60);
  const T = s.landing.targets, t = T.find((q) => q.manned && q.kind === 'box') || T.find((q) => q.manned);
  for (const x of T) if (x !== t) x.known = false;
  t.known = true;
  const nv = s.landing.navy.reduce((a, q) => Math.abs(q.v.y - t.y) < Math.abs(a.v.y - t.y) ? q : a).v;
  const L0 = Math.hypot(t.x - nv.x, t.y - nv.y), ux = (t.x - nv.x) / L0, uy = (t.y - nv.y) / L0;
  const man = ashore(s, s.units.find((u) => u.team === 0 && u.mounted), { x: t.x - 50 * ux, y: t.y - 50 * uy });
  /* (each look of hers can find another position firing and prefer it: the others are kept unknown and as if engaged
     over and over, so the question is only whether she will take this one) */
  const ask = () => { for (const x of T) if (x !== t) { x.known = false; x.engaged = 1e6; } for (const sh of s.landing.ships) sh.mission = null; s.landing.shipLook = 0; s.stepShips(); return s.landing.ships.some((sh) => sh.mission && sh.mission.t === t); };
  assert.ok(!ask(), 'a ship took on a position with our man 50 m short of it on her line');
  man.x = t.x - 10 * ux - 45 * uy; man.y = t.y - 10 * uy + 45 * ux;
  assert.ok(ask(), 'our man 45 m beside the position, out of her spread, still checked her fire');
  /* in the outer ring of her zone (past half a burst's reach of where her shorts would come down) she holds while he is
     free, and fires danger close once our men in front of it are pinned: the battle's own rule (fire-support.js) */
  man.x = t.x - 50 * ux - 24 * uy; man.y = t.y - 50 * uy + 24 * ux; man.suppression = 0;
  assert.ok(!ask(), 'our man 24 m off her line 50 m short, his head up, did not check her fire');
  man.suppression = 0.8;
  assert.ok(ask(), 'our man 24 m off her line pinned, she did not fire danger close');
});

test('On the beach below a bluff our men do not check her fire on a pit up on it: her shorts would burst on the bluff', () => {
  S.settings = { aiProfile: 'tactical', timeOfDay: 'day', weather: 'CLEAR', lighting: 'natural', environment: 'urban', squads: 6, mapSize: 240, drones: 1,
    armour: 'none', transport: 'none', fireSupport: 'mortars', mode: 'skirmish', scenario: 'landing', compactLayout: 'beach', fires: 'off',
    coast: 'bluffs', landingDoctrine: 'neptune', landingDefence: 'period', landingWeight: 'followon', landingPrep: { recon: true } };
  const s = new S(7); s.setAutoplay(true);
  for (const w of s.landing.waves) w.at = 1e9;
  run(s, 2);
  s.landing.bombard.done = true;
  s.landing.shipLook = 0; s.stepShips();
  const T = s.landing.targets, t = T.filter((q) => q.kind === 'pit').sort((a, b) => s.heightAt(b.x, b.y) - s.heightAt(a.x, a.y))[0];
  assert.ok(s.heightAt(t.x, t.y) > 8, 'a pit ' + s.heightAt(t.x, t.y).toFixed(1) + ' m up the bluff');
  for (const x of T) { x.known = x === t; x.manned = x === t ? 1 : 0; }
  const nv = s.landing.navy.reduce((a, q) => Math.abs(q.v.y - t.y) < Math.abs(a.v.y - t.y) ? q : a).v;
  const L0 = Math.hypot(t.x - nv.x, t.y - nv.y), ux = (t.x - nv.x) / L0, uy = (t.y - nv.y) / L0, back = t.x - (s.beachCover(t.y) - 12);
  ashore(s, s.units.find((u) => u.team === 0 && u.mounted), { x: t.x - back * ux, y: t.y - back * uy });
  const stepShips = s.stepShips.bind(s);
  s.stepShips = () => { for (const q of T) q.manned = q === t ? 1 : 0; return stepShips(); };
  for (const sh of s.landing.ships) sh.mission = null; s.landing.shipLook = 0; s.stepShips();
  assert.ok(s.landing.ships.some((sh) => sh.mission && sh.mission.t === t), 'our man on the beach ' + back.toFixed(0) + ' m short of a pit up the bluff checked her fire');
});

test('With the ships off the landing keeps its own figures; the page\'s changed scripts compile', () => {
  const M = S.shipToShoreModel, was = M.on;
  M.on = false;
  try {
    const s = landing(46, { recon: true });
    run(s, 25);
    assert.ok(!s.landing.navy, 'ships launched with the ships off');
    assert.ok(s.landing.bombard.shells > 3, 'the figures fired ' + s.landing.bombard.shells + ' shells');
  } finally { M.on = was; }
  for (const f of ['landing.js', 'shores.js', 'gunnery.js', 'waves.js']) new vm.Script(fs.readFileSync(GAME + '/' + f, 'utf8'), { filename: f });
});
console.log(n + ' passed');
