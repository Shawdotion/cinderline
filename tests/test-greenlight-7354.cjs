/* Green light 7.354: shapes and directions. Men and loads dropped from the battle's own transport come down by the
   canopies' physics (canopies.ts) through the battle's air, onto the battle's ground (paratroopers.ts): a rig's rated
   descent, the opening, the navigator's release point in a wind, the landing fall, the drag, a load made a cache, a
   drogue rig's least height, the free-fall team, the pass sized to the clear ground, the chosen drop zone, water, and
   each commander's own call.  node tests/test-greenlight-7354.cjs */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert = require('node:assert/strict'), fs = require('node:fs');
const base = GAME + '/';
for (const [, f] of fs.readFileSync(base + 'index.html', 'utf8').matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require(base + f); }
const S = CinderSim.Simulation, C = globalThis.CinderCanopies, AIR = S.airborneModel;
let n = 0; const ok = (name, fn) => { const note = fn(); n++; console.log('ok  ', name + (note ? '\n       ' + note : '')); };
const f0 = (v) => Number(v).toFixed(0), f1 = (v) => Number(v).toFixed(1), f2 = (v) => Number(v).toFixed(2);
const jumpersOf = (s) => s.units.filter((u) => /AIRBORNE/.test(u.squad || ''));
const mean = (a, f) => a.reduce((t, x) => t + f(x), 0) / Math.max(1, a.length);

/* An empty field 700 m across with nobody on it but who is dropped: the drop's own physics, cheaply. Summer turf unless
   asked. The wind is the battle's, set: w m/s towards +x. Stepped to `secs`, with `each` called every step. */
function field(set, wind) {
  S.settings = Object.assign({ mode: 'sandbox', environment: 'barren', mapSize: 700, squads: 2, fires: 'off', biome: 'summer' }, set);
  const s = new S(31);
  s.wind = s.wind || { x: 0, y: 0 }; s.wind.x = wind || .001; s.wind.y = 0; s.wind.speed = Math.abs(wind || 0); s.wind.gust = 0;
  for (const k of Object.keys(AIR.stats)) AIR.stats[k] = 0;
  return s;
}
const run = (s, secs, each) => { while (s.time < secs) { s.step(1 / 30); if (each) each(s); } return s; };
const MARK = { x: 350, y: 350 };

/* ---- the canopies ---- */
ok('a rig comes down at its rated speed under its rated load and faster under more; the newer round is the gentler; a wing flies', () => {
  const out = [];
  for (const id of ['t11', 't10', 'mc6', 'd6', 'ram']) {
    const R = C.RIGS[id], st = C.steady(R, R.rated.kg, 1.225), heavy = C.steady(R, R.rated.kg * 1.3, 1.225);
    assert.ok(Math.abs(st.sink - R.rated.sink) < .05 * R.rated.sink, id + ' at ' + R.rated.kg + ' kg: ' + f2(st.sink) + ' m/s, rated ' + R.rated.sink);
    assert.ok(heavy.sink > st.sink * 1.08, id + ' under 1.3 times the load: ' + f2(heavy.sink) + ' from ' + f2(st.sink));
    out.push(id + ' ' + f2(st.sink));
  }
  const man = 150, t11 = C.steady(C.RIGS.t11, man, 1.225), t10 = C.steady(C.RIGS.t10, man, 1.225), ram = C.steady(C.RIGS.ram, man, 1.225);
  assert.ok(t11.sink < t10.sink - .5, 'the T-11 under ' + man + ' kg ' + f2(t11.sink) + ' m/s, the T-10 ' + f2(t10.sink));
  assert.ok(ram.fwd > 8 && t10.fwd < 1, 'forward: the wing ' + f1(ram.fwd) + ' m/s, the round ' + f1(t10.fwd));
  /* thinner air: faster, by the square root of the density */
  const high = C.steady(C.RIGS.t10, man, .9);
  assert.ok(Math.abs(high.sink / t10.sink - Math.sqrt(1.225 / .9)) < .02, 'at 0.9 kg/m3: ' + f2(high.sink / t10.sink) + ' times');
  return 'rated descents m/s: ' + out.join(', ') + '; ' + man + ' kg under a T-11 ' + f2(t11.sink) + ', a T-10 ' + f2(t10.sink) + '; the wing ' + f1(ram.fwd) + ' forward, ' + f1(ram.sink) + ' down';
});

/* ---- a stick in still air, and the same stick in a wind ---- */
let calm, calmGreen;
ok('a stick in still air: every man out, under a canopy within seconds and tens of metres, strung along the run, and down round the mark', () => {
  const s = field({ airborneHeld: 10 }, 0), opened = new Map(), felt = new Map();
  assert.equal(s.canDrop(0), null);
  assert.equal(s.requestDrop(0, MARK, 10), null);
  assert.equal(s.airborne.aircraft.length, 1, 'an open field takes ten in one pass');
  const ac = s.airborne.aircraft[0]; calmGreen = { x: ac.green.x, y: ac.green.y };
  assert.ok(Math.abs(ac.height - AIR.altitude) < 1 && ac.rig === 't11', ac.rig + ' from ' + f0(ac.height) + ' m');
  let peak = 0;
  run(s, 110, () => {
    peak = Math.max(peak, s.airborneStatus().inAir);
    for (const u of s.units) {
      const J = u.jump; if (!J) continue;
      if (J.state === 'CANOPY' && !opened.has(u.id)) opened.set(u.id, { t: s.time - J.left, lost: ac.height - u.z, g: J.f.gPeak });
      if (J.land) felt.set(u.id, J.land.felt);
    }
  });
  const men = jumpersOf(s), st = AIR.stats, O = [...opened.values()];
  assert.equal(men.length, 10); assert.equal(st.out, 10); assert.equal(st.opened, 10); assert.equal(st.down, 10);
  assert.ok(peak >= 8, 'in the air together: ' + peak);
  assert.ok(men.every((u) => !u.inAir && Math.abs(u.z || 0) < .01 && !u.jump), 'somebody is still in the air or in his harness at 110 s');
  const tO = mean(O, (o) => o.t), lost = mean(O, (o) => o.lost);
  assert.ok(tO > 2 && tO < 8, 'a canopy full ' + f1(tO) + ' s after the door');
  assert.ok(lost > 20 && lost < 90, f0(lost) + ' m gone before he is under it');
  assert.ok(st.gPeak > 1.5 && st.gPeak < 9, 'the hardest opening ' + f1(st.gPeak) + ' g');
  /* where they came down: the canopies' places on the ground say where each landed (the men have since rallied) */
  const L = s.airborne.cloth.map((c) => c.x), strung = Math.max(...L) - Math.min(...L);
  const cx = mean(s.airborne.cloth, (c) => c.x), cy = mean(s.airborne.cloth, (c) => c.y), off = Math.hypot(cx - MARK.x, cy - MARK.y);
  assert.equal(s.airborne.cloth.length, 10, 'a canopy left on the ground for each');
  assert.ok(strung > 120, 'the stick strung along ' + f0(strung) + ' m');
  assert.ok(off < 60, 'the middle of the stick ' + f0(off) + ' m from the mark');
  assert.equal(st.dragged, 0, 'nobody is dragged in still air');
  calm = { off, strung, hurt: st.hurt, felt: mean([...felt.values()], (v) => v) };
  return 'full ' + f1(tO) + ' s and ' + f0(lost) + ' m after the door, ' + f1(st.gPeak) + ' g at most; strung along ' + f0(strung) + ' m, its middle ' + f0(off) + ' m from the mark; hurt ' + st.hurt;
});

ok('in a wind the green light comes on up the wind and the stick still comes down round the mark; the ground going by is felt in the legs; a canopy the wind holds up drags its man until he frees it', () => {
  const s = field({ airborneHeld: 10 }, 12), felt = new Map(), touch = new Map();
  assert.equal(s.requestDrop(0, MARK, 10), null);
  const ac = s.airborne.aircraft[0], moved = calmGreen.x - ac.green.x;
  assert.ok(moved > 150, 'the release point ' + f0(moved) + ' m up the wind of the still-air one');
  let towed = 0, far = 0;
  run(s, 135, () => { for (const u of s.units) { const J = u.jump; if (!J) continue; if (J.land) felt.set(u.id, J.land.felt); if (!u.inAir && !touch.has(u.id)) touch.set(u.id, { x: u.x, y: u.y }); if (u.thrown && u.thrown.tow) { towed++; if (J.drag > far) far = J.drag; } } });
  const men = jumpersOf(s), st = AIR.stats, legs = mean([...felt.values()], (v) => v);
  assert.equal(st.down, 10);
  assert.ok(legs > calm.felt * 1.08, 'his legs feel ' + f2(legs) + ' m/s with the ground going by, ' + f2(calm.felt) + ' in still air');
  /* where their feet first touched (the canopies lie down the wind of that by a drag and a line's length) */
  const T = [...touch.values()], cx = mean(T, (c) => c.x), cy = mean(T, (c) => c.y), off = Math.hypot(cx - MARK.x, cy - MARK.y);
  assert.equal(T.length, 10);
  assert.ok(off < 60, 'the middle of the stick touched down ' + f0(off) + ' m from the mark');
  assert.ok(st.dragged >= 3 && towed > 0, 'dragged: ' + st.dragged + ' of 10');
  assert.ok(far > 1 && far < 400, 'the furthest dragged ' + f1(far) + ' m');
  /* (Long way down) the drag can knock a man senseless now (paratroopers.ts dragged): he cannot work his own release and
     goes on until his canopy catches, the wind drops or a mate runs him down. Every man who can use his hands is free. */
  const able = (u) => u.alive && !u.incapacitated;
  assert.ok(men.every((u) => !able(u) || (!(u.thrown && u.thrown.tow) && !u.jump)), 'somebody able is still being dragged, or in his harness, at 135 s');
  assert.ok(men.every((u) => able(u) || !u.jump || !u.jump.can || !u.jump.can.up || u.jump.helper != null), 'a man who cannot free himself, with nobody going to him');
  return 'released ' + f0(moved) + ' m further up the wind; the middle of the stick touched down ' + f0(off) + ' m from the mark; felt ' + f2(legs) + ' m/s (still air ' + f2(calm.felt) + '); ' + st.dragged + ' of 10 dragged, ' + f1(far) + ' m at most; hurt ' + st.hurt + ' (still air ' + calm.hurt + ')';
});

ok('what holds a man against his canopy is the ground he lies on: a wind that only stands the canopies up on turf drags the stick on snow', () => {
  const dragged = {};
  for (const biome of ['summer', 'winter']) {
    const s = field({ airborneHeld: 10, biome }, 7);
    assert.equal(s.requestDrop(0, MARK, 10), null);
    let up = 0;
    run(s, 125, () => { for (const u of s.units) if (u.jump && u.jump.state === 'DOWN' && u.jump.can && u.jump.can.up) up++; });
    assert.equal(AIR.stats.down, 10);
    assert.ok(up > 0, 'on ' + biome + ' ground no canopy stood in the wind');
    const u0 = s.units[0], G = S.bodyGrip(s, u0, {});
    dragged[biome] = { n: AIR.stats.dragged, mu: G ? G.mu : S.flightModel.slide / 9.81 };
  }
  assert.ok(dragged.winter.mu < dragged.summer.mu * .6, 'the ground holds a body by ' + f2(dragged.summer.mu) + ' on turf, ' + f2(dragged.winter.mu) + ' on snow');
  assert.equal(dragged.summer.n, 0, 'on turf ' + dragged.summer.n + ' were dragged');
  assert.ok(dragged.winter.n >= 5, 'on snow ' + dragged.winter.n + ' of 10 were dragged');
  return 'in 7 m/s: on turf (held by ' + f2(dragged.summer.mu) + ' of his weight) ' + dragged.summer.n + ' dragged, on snow (' + f2(dragged.winter.mu) + ') ' + dragged.winter.n + ' of 10';
});

/* ---- the landing itself ---- */
ok('the same man feels a faster landing harder, and one who was taught to fall feels less of the same landing', () => {
  const s = field({ airborneHeld: 2 }, 0);
  assert.equal(s.requestDrop(0, MARK, 2), null);
  run(s, 100);
  const u = jumpersOf(s)[0];
  assert.ok(u && !u.jump && !u.inAir);
  const land = (sk, v) => { const J = { sk, left: 7, rig: 't11' }; s.landOne(u, J, v); return J.land; };
  const slow = land(.6, 3), fast = land(.6, 4.5), raw = land(.05, 4), taught = land(.95, 4);
  assert.ok(fast.felt > slow.felt * 1.3, 'at 3 m/s he feels ' + f2(slow.felt) + ', at 4.5 ' + f2(fast.felt));
  assert.ok(taught.felt < raw.felt * .9 && taught.q > raw.q, 'taught: ' + f2(taught.felt) + ' m/s with ' + f2(taught.q) + ' of a fall; untaught: ' + f2(raw.felt) + ' with ' + f2(raw.q));
  assert.ok(taught.felt < 4, 'a taught fall leaves his legs less than the speed he came down at: ' + f2(taught.felt));
  return 'felt at 3 and 4.5 m/s: ' + f2(slow.felt) + ', ' + f2(fast.felt) + '; at 4 m/s taught ' + f2(taught.felt) + ', untaught ' + f2(raw.felt);
});

/* ---- a load ---- */
ok('a load comes down under a cargo canopy and is a cache of its side where it lands', () => {
  const s = field({ airborneHeld: 4 }, 0);
  assert.equal(s.canDrop(0, 'bundle'), null);
  const before = (s.ammoCaches || []).length;
  assert.equal(s.requestDrop(0, MARK, 1, { kind: 'bundle' }), null);
  assert.ok(C.RIGS[s.airborne.aircraft[0].rig].cargo, 'under a cargo canopy');
  let land = null;
  run(s, 90, () => { for (const r of s.airborne.loads) if (r.land && !land) land = r.land; });
  const caches = s.ammoCaches || [];
  assert.equal(AIR.stats.loads, 1); assert.equal(caches.length, before + 1, 'a cache where it came down');
  const c = caches[caches.length - 1], off = Math.hypot(c.x - MARK.x, c.y - MARK.y);
  assert.equal(c.team, 0); assert.ok(c.rounds > 0 && off < 150, f0(off) + ' m from the mark');
  assert.ok(land && land.v > 3 && land.v < 12, 'it landed at ' + (land ? f1(land.v) : '-') + ' m/s');
  assert.equal(jumpersOf(s).length, 0, 'no man went with it');
  return 'down at ' + f1(land.v) + ' m/s, ' + f0(off) + ' m from the mark: ' + c.rounds + ' rounds';
});

/* ---- a drogue rig's least height, and free fall ---- */
ok('a rig that opens off a drogue is not dropped from under 200 m; a free-fall team leaves at 3,700 m, falls to its pull height and flies to its mark', () => {
  const fed = field({ airborneHeld: 10, factions: ['federation', 'coalition'] }, 0);
  assert.equal(fed.requestDrop(0, MARK, 10), null);
  const a = fed.airborne.aircraft[0];
  assert.equal(a.rig, 'd6'); assert.ok(a.height >= 200, 'the D-6 from ' + f0(a.height) + ' m');
  const s = field({ airborneHeld: 8 }, 0), seen = new Map();
  assert.equal(s.requestDrop(0, MARK, 8, { kind: 'halo' }), null);
  const h = s.airborne.aircraft[0];
  assert.ok(Math.abs(h.height - AIR.halo.altitude) < 1 && C.RIGS[h.rig].kind === 'wing', h.rig + ' from ' + f0(h.height) + ' m');
  run(s, 260, () => {
    for (const u of s.units) {
      const J = u.jump; if (!J) continue;
      let R = seen.get(u.id); if (!R) seen.set(u.id, R = { fast: 0 });
      if (J.state === 'FREEFALL') R.fast = Math.max(R.fast, -J.f.vz);
      if (J.state === 'CANOPY' && R.open == null) { R.open = u.z; R.fell = s.time - J.left; }
      if (J.land && !R.land) R.land = { x: u.x, y: u.y, felt: J.land.felt, t: s.time - J.left };
    }
  });
  const R = [...seen.values()], st = AIR.stats;
  assert.equal(st.out, 8); assert.equal(st.down, 8);
  const open = mean(R, (r) => r.open), fell = mean(R, (r) => r.fell), fast = mean(R, (r) => r.fast), far = Math.max(...R.map((r) => Math.hypot(r.land.x - MARK.x, r.land.y - MARK.y)));
  assert.ok(fast > 40 && fast < 75, 'falling at ' + f0(fast) + ' m/s');
  assert.ok(fell > 40 && fell < 80, f0(fell) + ' s of free fall');
  assert.ok(open > AIR.halo.floor && open < AIR.halo.pull + 150, 'under a canopy at ' + f0(open) + ' m');
  assert.ok(far < 150, 'the furthest of them ' + f0(far) + ' m from the mark');
  assert.ok(st.gPeak < 8, 'the hardest opening ' + f1(st.gPeak) + ' g');
  return 'the D-6 from ' + f0(a.height) + ' m; free fall ' + f0(fell) + ' s at ' + f0(fast) + ' m/s, under a wing at ' + f0(open) + ' m, ' + f1(st.gPeak) + ' g, the furthest ' + f0(far) + ' m from the mark, hurt ' + st.hurt;
});

/* ---- real ground: a town and the country round it ---- */
const country = (set) => { S.settings = Object.assign({ squads: 4, mapSize: 1200 }, set); const s = new S(23); for (const k of Object.keys(AIR.stats)) AIR.stats[k] = 0; return s; };
ok('a pass is as many men as the clear ground under it is long: over a town a stick goes out two at a time from aircraft in trail, the drop zone chosen from there takes more, and open country takes it whole', () => {
  const a = country({ airborneHeld: 12 });
  const built = (p, r) => { let c = 0; for (const o of a.buildings) if (Math.hypot(o.x - p.x, o.y - p.y) < r) c++; return c; };
  /* the most built-up place on it, and the emptiest */
  let town = null, open = null;
  for (let x = 200; x <= a.map.w - 200; x += 40) for (let y = 200; y <= a.map.h - 200; y += 40) {
    const c = built({ x, y }, 120); let k = built({ x, y }, 220) * 3 + (a.waterDepth(x, y) > .2 ? 50 : 0);
    for (const t of a.foliage) if (!t.bush && Math.hypot(t.x - x, t.y - y) < 220) k++;
    if (!town || c > town.c) town = { x, y, c };
    if (!open || k < open.k) open = { x, y, k };
  }
  assert.ok(town.c >= 8, 'a built-up place: ' + town.c + ' buildings within 120 m');
  const sticks = (p) => { const s = country({ airborneHeld: 12 }); assert.equal(s.requestDrop(0, p, 12), null); return s.airborne.aircraft.map((q) => q.men); };
  const dz = a.dropZoneNear(0, town), near = built(dz, 120);
  const over = sticks(town), chosen = sticks(dz), whole = sticks(open);
  assert.ok(over.length >= 4 && Math.max(...over) <= 4, 'over the town: sticks of ' + over.join(', '));
  assert.ok(near < town.c / 4 && !a.buildingAt(dz.x, dz.y) && a.waterDepth(dz.x, dz.y) < .2, near + ' buildings within 120 m of the chosen ground');
  assert.ok(chosen.length < over.length && Math.max(...chosen) > Math.max(...over), 'on the chosen ground: sticks of ' + chosen.join(', '));
  assert.ok(whole.length === 1 && whole[0] === 12, 'in open country: sticks of ' + whole.join(', '));
  return 'over ' + town.c + ' buildings: sticks of ' + over.join(', ') + '; the ground chosen ' + f0(Math.hypot(dz.x - town.x, dz.y - town.y)) + ' m off, ' + near + ' buildings near it: ' + chosen.join(', ') + '; open country: ' + whole.join(', ');
});

/* ---- a battle: water, and each commander's own call ---- */
ok('asked for a drop on a lake the chooser gives dry ground; men put over it all the same jump in life preservers, and one who comes down in it is the water\'s until he is out; each commander calls his own drop beside an objective', () => {
  const s = country({ airborneHeld: 12, airborneHeldB: 12 }); s.setAutoplay(true);
  /* the middle of the widest deep water */
  let lake = null;
  for (let x = 60; x < s.map.w - 60; x += 20) for (let y = 60; y < s.map.h - 60; y += 20) {
    if (!(s.waterDepth(x, y) > AIR.deep)) continue;
    let r = 0; while (r < 300 && [0, 1, 2, 3, 4, 5, 6, 7].every((k) => s.waterDepth(x + Math.cos(k * Math.PI / 4) * (r + 20), y + Math.sin(k * Math.PI / 4) * (r + 20)) > AIR.deep)) r += 20;
    if (!lake || r > lake.r) lake = { x, y, r };
  }
  assert.ok(lake, 'no deep water on this ground');
  const dz = s.dropZoneNear(0, lake);
  assert.ok(s.waterDepth(dz.x, dz.y) < .2, 'the chosen ground is ' + f2(s.waterDepth(dz.x, dz.y)) + ' m under water');
  assert.equal(s.requestDrop(0, lake, 4), null);
  assert.ok(s.airborne.aircraft.every((p) => p.vests), 'the jumpmaster saw the water: life preservers');
  const wet = new Map(); let shed = 0, early = 0;
  while (s.time < 150 && !(shed && s.airborne.cmd && s.airborne.cmd[0].at && s.airborne.cmd[1].at)) {
    s.step(1 / 30);
    for (const u of s.units) {
      if (!u.swimmer || u.team !== 0 || !/AIRBORNE/.test(u.squad || '')) continue;
      if (!wet.has(u.id)) wet.set(u.id, { lpu: !!u.lpu, held: !!u.jump && u.rallyUntil > s.time });
      if (!u.jump) early++;
      if (u.cold && u.cold.shed && u.cold.shed.includes('harness') && !wet.get(u.id).shed) { wet.get(u.id).shed = s.time; shed++; }
    }
  }
  const W = [...wet.values()], cmd = s.airborne.cmd || [{}, {}];
  assert.ok(AIR.stats.water >= 1 && W.length >= 1, 'in the water: ' + AIR.stats.water);
  assert.ok(W.every((w) => w.lpu && w.held), 'each in his life preserver, and not rallied by the drop while he swims');
  assert.equal(early, 0, 'a man in the water was let go by the drop before he was out');
  assert.ok(shed >= 1, 'out of his harness in the water');
  for (const team of [0, 1]) {
    const c = cmd[team];
    assert.ok(c && c.at > 0 && c.dz, (team ? 'RED' : 'BLUE') + '\'s commander has not called his drop by ' + f0(s.time) + ' s');
    assert.ok(s.waterDepth(c.dz.x, c.dz.y) < .2 && !s.buildingAt(c.dz.x, c.dz.y), 'his drop zone is on open dry ground');
    const obj = (s.missionFor(team).objectives || []).reduce((m, o) => (!m || Math.hypot(o.x - c.dz.x, o.y - c.dz.y) < Math.hypot(m.x - c.dz.x, m.y - c.dz.y) ? o : m), null);
    assert.ok(obj && Math.hypot(obj.x - c.dz.x, obj.y - c.dz.y) < 420, 'beside an objective');
  }
  return W.length + ' of 4 in the water at ' + f0([...wet.values()][0].shed || 0) + ' s out of his harness; called at ' + f0(cmd[0].at) + ' and ' + f0(cmd[1].at) + ' s: ' + cmd[0].why + ' / ' + cmd[1].why;
});

console.log(n + ' passed');
