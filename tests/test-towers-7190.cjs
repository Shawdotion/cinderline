/* Towers (7.190): the masts that stand over a country as things of the world (towers.ts). Shapes and directions: placing
   them is deterministic, and the same tower stands at the same world point seen from two battles at one place; at I69,
   under the FAA's rules, a 300 ft tower is lit and a 150 ft one far from the runway is not, while a short one close to the
   runway that rises through its 100:1 notice surface is; the photocell puts a tower's lights to night at dusk, and an
   overcast evening sooner; the ADLS is off (its stand-in a test bed: woken there when a 172 comes near, asleep after it
   has gone); a 172 flown into a tower, or into a guy wire, strikes it and falls on to the ground, the guy hanging in its
   own sag; with the grid down and the battery flat the lights go dark; inside the window a tower is solid to men and its
   top is seen by a helicopter's pilot; a mast and its guys beyond the window are what a helicopter keeps above and puts
   down clear of, and a jet's low pass reads a mast's top with the ground. node tests/test-towers-7190.cjs */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert = require('node:assert/strict'), fs = require('node:fs'), path = require('node:path');
const quiet = console.log; console.log = () => {};
for (const [, f] of fs.readFileSync(path.join(GAME, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require(path.join(GAME, f)); }
require(path.join(GAME, 'atlas-place.js'));
console.log = quiet;
const tests = []; const test = (n, f) => tests.push([n, f]);
const say = (...a) => console.log('     ' + a.join(' '));
const S = CinderSim.Simulation, TW = CinderTowers, W = CinderWings, PP = CinderPlanePilot, T = S.atlasTime;
const FT = 0.3048, KT = 0.514444, DEG = Math.PI / 180;
const f1 = (v, n) => Number(v).toFixed(n == null ? 1 : n);
const base = { aiProfile: 'tactical', lighting: 'natural', environment: 'woodland', fires: 'off' };

/* the 172's own battle at I69: placed in the United States, the FAA's rules, a July day */
S.settings = Object.assign({}, base, S.c172Settings({}), { timeOfDay: 'day', weather: 'CLEAR', season: 7 });
const A = new S(4);
TW.place(A);
/* a light battle of its own window (2 km), not placed, its men taken off */
S.settings = Object.assign({}, base, { mode: 'skirmish', scenario: 'none', mapSize: 2000, timeOfDay: 'day', weather: 'CLEAR', squads: 1, armour: 'none', transport: 'none', fireSupport: 'none', drones: 0, atlas: null });
const B = new S(7);
B.units.length = 0; if (B.squads) B.squads.length = 0; B.vehicles.length = 0; if (B.wind) { B.wind.x = 0; B.wind.y = 0; }
B.resolveObjectives = () => {}; B.checkBreakOff = () => {};
const W0 = Object.assign({}, A.atlas.when), LAT = A.atlas.where.lat, LON = A.atlas.where.lon, DAY = T.sunDay(LAT, LON, W0.t, W0.zone);
const atNight = () => { A.atlas.when = Object.assign({}, W0, { t: DAY.sunset + 2 * 3600 }); A._towerSky = null; };
const restore = () => { A.atlas.when = W0; A.time = 0; A._towerSky = null; };
const fromRunway = (sim, x, y) => { const r = TW.runways(sim)[0]; if (!r) return Infinity; const dx = r.bx - r.ax, dy = r.by - r.ay, L = Math.hypot(dx, dy), s = Math.max(0, Math.min(L, ((x - r.ax) * dx + (y - r.ay) * dy) / L)); return Math.hypot(x - r.ax - dx * s / L, y - r.ay - dy * s / L); };

/* a 172 in the air (as test-compass-7185 makes one): heading true (deg), speed (kt), at a battle height z */
let nPlanes = 0;
function inAir(s, hdgTrue, kt, x, y, z) {
  const angle = (hdgTrue - 90) * DEG, rec = s.planePark({ x, y, angle, id: 'T' + nPlanes++, load: { front: 80 }, gal: 40 });
  const b = W.body('c172rg', { x, y, z, angle, pitch: 0.02, roll: 0, speed: kt * KT });
  CinderC172.loadout(b, { front: 80, gal: 40 });
  b.ctl[W.CH.gear] = b.cmd[W.CH.gear] = 0; b.ctl[W.CH.valve] = b.cmd[W.CH.valve] = 1;
  for (const Pt of b.af.parts) for (const e of Pt.fx) if (e.def.name === 'propeller') b.s[e.off] = -1;
  rec.b = b; rec.hard = CinderWingsFly.hardPoints(b.af);
  Object.assign(rec.hands, { gear: 0, brake: 0, throttle: 0.7, key: 3, mags: 1, master: 1, mix: 1, prop: 0.85, carb: 0, fuel: 3 });
  const c0 = CinderPlanes.commandsOf(rec, s, 0); b.ctl[W.CH.throttle] = b.cmd[W.CH.throttle] = c0.throttle;
  W.write(b, rec.p); CinderPlanes.fieldsOf(s, rec); rec.state = 'flying';
  return rec;
}
/* flown level at its height by the field's own pilot's hands until it has struck something, or `secs` have gone */
function flyUntil(s, rec, z, secs) {
  const st = {};
  for (let i = 0; i < secs * 30 && !rec.crashed; i++) { PP.attitude(rec, st, PP.pitchForHeight(rec, z, 2 * DEG), 0, 1 / 30); s.step(1 / 30); }
  return rec.crashed;
}

test('placing is deterministic, and the same tower stands at the same world point seen from two battles at one place', () => {
  const key = (t) => [t.id, t.kind, f1(t.x, 3), f1(t.y, 3), f1(t.h, 3), t.system, t.lights.length].join(' ');
  const first = A.towers.map(key);
  TW.place(A, true);
  assert.deepEqual(A.towers.map(key), first);
  /* the second battle, its window's middle a kilometre north and half a kilometre west of I69's point */
  B.atlas = { where: { lat: LAT + 0.009, lon: LON - 0.006, elev: 257.1, land: 'county', bearing: 0 }, when: W0, weather: A.atlas.weather };
  TW.place(B, true);
  const byId = new Map(B.towers.map((t) => [t.id, t])), FB = TW.frameOf(B), back = {};
  let same = 0, worst = 0, worstM = 0, inside = 0, nearRunway = 0;
  for (const t of A.towers) {
    const u = byId.get(t.id);
    if (!u) continue;
    /* (in either window, kept and of its kind by the world's ground, as out of both; its room and its height the window's) */
    if (!t.far || !u.far) { inside++; assert.equal(u.kind, t.kind); continue; }
    same++;
    if (fromRunway(A, t.x, t.y) < 7000) nearRunway++;
    worst = Math.max(worst, Math.abs(t.lat - u.lat), Math.abs(t.lon - u.lon));
    assert.equal(u.kind, t.kind); assert.equal(f1(u.h, 6), f1(t.h, 6)); assert.equal(u.system, t.system);
    TW.toWorld(FB, u.x, u.y, back);
    worstM = Math.max(worstM, Math.abs(back.lat - t.lat) * 111200, Math.abs(back.lon - t.lon) * 111320 * Math.cos(t.lat * DEG));
  }
  const kinds = {}; for (const t of A.towers) kinds[t.kind] = (kinds[t.kind] || 0) + 1;
  say(A.towers.length, 'towers within 20 km of I69 (' + A.towers.filter((t) => !t.far).length + ' in its window),', JSON.stringify(kinds));
  say(B.towers.length, 'round the second battle;', same, 'the same towers beyond both windows (' + nearRunway + ' within 7 km of I69\'s runway, cut and lit by the world\'s runways in both), world points equal to', worst.toExponential(1), 'deg, laid on its map to', worstM.toExponential(1), 'm;', inside, 'in a window, of the same kind in both');
  say('the world\'s runways round I69:', TW.runways(A).map((r) => r.name + ' ' + Math.round(r.len / FT) + ' ft').join(', '));
  assert.ok(A.towers.length >= 30 && same >= 20 && nearRunway >= 1 && worst < 1e-9 && worstM < 1e-6);
});

test('at I69 a 300 ft tower is lit and a 150 ft one far from the runway is not; their flashes are one', () => {
  const x = A.map.w / 2 + 9000, y = A.map.h / 2;
  const t300 = TW.make(A, { kind: 'lattice4', x, y, h: 300 * FT, id: 'test300' }), t150 = TW.make(A, { kind: 'lattice3', x, y: y + 600, h: 150 * FT, id: 'test150' });
  say('300 ft,', f1(fromRunway(A, x, y) / 1000), 'km from the runway:', t300.system, '(' + t300.why + '):', t300.lights.map((L) => L.type + 'x' + L.count + ' at ' + f1(L.z / FT, 0) + ' ft').join(', '));
  say('150 ft:', t150.system);
  assert.equal(TW.rulesOf(A), 'faa');
  assert.ok(t300.system !== 'none' && /77\.9\(a\)/.test(t300.why) && t300.lights.some((L) => /L-86[45]|L-856/.test(L.type)));
  assert.equal(t150.system, 'none');
  /* every flashing light of the structure on one phase: on and off together through two minutes */
  t300.lit = true; t300.mode = 'night';
  const flash = t300.lights.filter((L) => L.flash && TW.activeOf(t300, L));
  let apart = 0, on = 0;
  for (let t = 0; t < 120; t += 0.05) { const v = flash.map((L) => TW.lightOn(t300, L, t)); if (v.some((q) => q !== v[0])) apart++; if (v[0]) on++; }
  /* and its beam: full to a pilot level with it, dim to a man under it */
  const L0 = flash[0], side = TW.beamOf(L0.type, 0), under = TW.beamOf(L0.type, -80);
  say(flash.length, 'flashing lights at night, apart at', apart, 'of 2,400 instants, on', f1(on / 24, 0) + ' % of the time;', L0.type, 'to a pilot level with it', f1(side * TW.intensity(t300, L0), 0), 'cd, to a man under it', f1(under * TW.intensity(t300, L0), 0), 'cd');
  assert.ok(flash.length >= 2 && apart === 0 && on > 0 && side === 1 && Math.abs(under - 0.01) < 1e-9);
});

test('close to I69\'s runway a short tower that rises through its 100:1 notice surface is lit', () => {
  const r = TW.runways(A)[0], mx = (r.ax + r.bx) / 2, my = (r.ay + r.by) / 2, L = Math.hypot(r.bx - r.ax, r.by - r.ay), nx = -(r.by - r.ay) / L, ny = (r.bx - r.ax) / L;
  const near = TW.make(A, { kind: 'monopole', x: mx + nx * 1200, y: my + ny * 1200, h: 30, id: 'testNear' });
  const out = TW.make(A, { kind: 'monopole', x: mx + nx * 7000, y: my + ny * 7000, h: 30, id: 'testOut' });
  say(r.name, f1(r.len / FT, 0), 'ft long; a 30 m pole 1.2 km off it:', near.system, '(' + near.why + '), ' + near.lights.map((L) => L.type + (L.flash ? ' flashing' : ' steady') + ' x' + L.count).join(', ') + '; 7 km off:', out.system);
  assert.ok(r.len > 3200 * FT && /77\.9\(b\)/.test(near.why) && near.system === 'low' && near.lights.every((L) => L.type === 'L-810' && !L.flash));
  assert.equal(out.system, 'none');
});

test('the photocell puts the lights to night at dusk, and an overcast evening sooner', () => {
  const tw = TW.make(A, { kind: 'lattice4', x: A.map.w / 2 - 9000, y: A.map.h / 2, h: 100, id: 'testDusk', system: 'red' });
  tw.adls = false; TW.add(A, tw);
  const K = CinderSky, clouds0 = K.clouds;
  const changes = (cover) => {
    K.clouds = () => ({ cover, precip: { mmh: 0 }, layers: [] }); A.atlas.when = Object.assign({}, W0, { t: DAY.sunset - 3600 }); tw.mode = null;
    const out = []; let m = null;
    for (let s = 0; s <= 7200; s += 30) { A.time = s; A._towerSky = null; TW.state(A, 0.5); if (tw.mode !== m) { out.push({ mode: tw.mode, sun: A._towerSky.sun, lux: tw.Ev }); m = tw.mode; } }
    return out;
  };
  const red = tw.lights.find((L) => L.type === 'L-864');
  let clear, grey, dayOn = 0, nightOn = 0;
  try {
    clear = changes(0);
    for (let t = 0; t < 10; t += 0.1) if (TW.lightOn(tw, red, t)) nightOn++;
    grey = changes(1);
    A.atlas.when = Object.assign({}, W0); A.time = 0; A._towerSky = null; TW.state(A, 0.5);
    for (let t = 0; t < 10; t += 0.1) if (TW.lightOn(tw, red, t)) dayOn++;
  } finally { K.clouds = clouds0; restore(); }
  const tell = (c) => c.map((q) => q.mode + ' (sun ' + f1(q.sun) + ' deg, ' + f1(q.lux, 0) + ' lux on the cell)').join(' -> ');
  say('clear:', tell(clear)); say('overcast:', tell(grey));
  say('its L-864 at noon on', dayOn, 'of 100 tenths of a second; at night', nightOn);
  assert.deepEqual(clear.map((q) => q.mode), ['day', 'twilight', 'night']);
  assert.deepEqual(grey.map((q) => q.mode), ['day', 'twilight', 'night']);
  assert.ok(clear[1].sun > -3 && clear[1].sun < 6 && clear[2].sun < 0 && clear[2].sun > -9);
  assert.ok(grey[1].sun > clear[1].sun + 0.5 && grey[2].sun > clear[2].sun + 0.5);
  assert.ok(dayOn === 0 && nightOn > 0);
});

test('the ADLS is off; on its test bed a tower wakes when a 172 comes near and sleeps after it has gone', () => {
  const lit = A.towers.filter((t) => t.system === 'red' || t.system === 'dual').length;
  say(lit, 'red and dual towers round I69,', A.towers.filter((t) => t.adls).length, 'of them with the ADLS (its switch off)');
  assert.ok(lit > 0 && A.towers.every((t) => !t.adls));
  TW.model.adls.on = true;
  const tw = TW.make(A, { kind: 'lattice4', x: A.map.w / 2 + 7000, y: A.map.h / 2 + 6000, h: 110, id: 'testADLS', system: 'red' });
  tw.adls = true; TW.add(A, tw);
  const rec = A.planes[0], p0 = Object.assign({}, rec.p), seen = [];
  const put = (dx, dy, up) => { Object.assign(rec.p, { x: tw.x + dx, y: tw.y + dy, z: tw.z0 + up, onGround: false }); };
  try {
    atNight();
    put(-15000, 0, 300); A.time = 0; TW.state(A, 0.5); seen.push(['15 km out', tw.lit]);
    put(-1000, 0, 520); A.time = 5; TW.state(A, 0.5); seen.push(['1 km out but 520 m up, over its volume', tw.lit]);
    put(-2500, 0, 250); A.time = 20; TW.state(A, 0.5); seen.push(['2.5 km out, 250 m over its foot', tw.lit]);
    put(9000, 0, 300); A.time = 35; TW.state(A, 0.5); seen.push(['gone 9 km, 15 s later', tw.lit]);
    A.time = 55; TW.state(A, 0.5); seen.push(['35 s later', tw.lit]);
  } finally { Object.assign(rec.p, p0); restore(); TW.model.adls.on = false; }
  say(tw.system, 'with ADLS on its test bed, at night:', seen.map((q) => q[0] + ' ' + (q[1] ? 'lit' : 'dark')).join('; '));
  assert.deepEqual(seen.map((q) => q[1]), [false, false, true, true, false]);
});

test('a 172 flown into a tower, or into a guy wire, strikes it and falls on to the ground; the guy hangs in its sag', () => {
  /* (the second battle's own towers away: a test bed's) */
  S.settings.towers = 0; TW.place(B, true); delete S.settings.towers;
  const x0 = 250, y0 = 700, g0 = B.heightAt(x0, y0);
  const lat = TW.make(B, { kind: 'lattice3', x: x0 + 700, y: y0, h: 80, id: 'testMast' }); TW.add(B, lat);
  const r1 = inAir(B, 90, 100, x0, y0, lat.z0 + 40);
  const why1 = flyUntil(B, r1, lat.z0 + 40, 25);
  /* a guyed mast with one of its ways pointing west, at the 172 coming in from the west along it, 50 m up */
  const y1 = 1350, gm = TW.make(B, { kind: 'guyed', x: x0 + 900, y: y1, h: 150, id: 'testGuyed', az0: 270 * DEG }); TW.add(B, gm);
  const r2 = inAir(B, 90, 100, x0, y1, gm.z0 + 50);
  const why2 = flyUntil(B, r2, gm.z0 + 50, 25);
  const at2 = Math.hypot(r2.p.x - gm.x, r2.p.y - gm.y);
  say('at', f1(lat.z0 + 40 - g0, 0), 'm over the ground at 100 kt:', why1, '|', why2, Math.round(at2), 'm from the mast (its anchors', Math.round(gm.anchorR), 'm out, its guys', f1(2 * gm.guyR * 100, 1), 'cm thick)');
  assert.match(String(why1), /struck the tower's steelwork/);
  assert.match(String(why2), /struck the tower's guy wire/);
  assert.ok(at2 > 15 && at2 < gm.anchorR);
  /* struck in the air it is not stopped there: it goes on by its own forces, nobody's hands on it, until it is down */
  const z2 = r2.p.z - B.heightAt(r2.p.x, r2.p.y), t2 = B.time;
  for (let i = 0; i < 120 * 30 && (r1.falling || r2.falling); i++) B.step(1 / 30);
  const down = r2.book.find((q) => q.what === 'down');
  say('struck', f1(z2, 1), 'm over the ground; down', down ? f1(down.t - t2, 1) + ' s later, ' + down.why + ', at ' + f1(down.v / KT, 0) + ' kt' : 'never', '; the other', r1.falling ? 'still falling' : 'down');
  assert.ok(z2 > 20 && !r2.falling && !r1.falling && down && r2.p.z - B.heightAt(r2.p.x, r2.p.y) < 4);
  /* the top guy: its chord, its sag w L^2 / 8 T0 at its middle, the battle's eight pieces through it */
  const g = gm.guys.reduce((a, q) => (q.z > a.z ? q : a)), mid = TW.guyAt(gm, g, 0.5), L = Math.hypot(g.ax - g.bx, g.ay - g.by, g.az + 0.6 - gm.z0 - g.z);
  say('its top guy:', f1(L, 0), 'm of', f1(gm.strand[0] * 1000, 1), 'mm strand, hanging', f1(g.sag, 2), 'm below its chord at its middle (z', f1(mid.z - gm.z0, 1), 'm over the foot);', gm.gw.length / 6, 'pieces in all');
  assert.ok(g.sag > 1.5 && g.sag < 4 && gm.gw.length / 6 === gm.guys.length * TW.model.strike.guyPieces);
  /* what it costs an aeroplane a step: with no tower near (the grid's one look), and beside one */
  const r3 = inAir(B, 90, 100, 1800, 300, B.heightAt(1800, 300) + 300), N = 20000;
  let t0 = process.hrtime.bigint(); for (let i = 0; i < N; i++) TW.strikePlane(B, r3, 1 / 30); const far = Number(process.hrtime.bigint() - t0) / N / 1000;
  const r4 = inAir(B, 0, 100, gm.x - 30, gm.y + 60, gm.z0 + 100);
  t0 = process.hrtime.bigint(); for (let i = 0; i < N; i++) TW.strikePlane(B, r4, 1 / 30); const nearC = Number(process.hrtime.bigint() - t0) / N / 1000;
  say('the strike test a 172 a step:', f1(far, 2), 'us with no tower near,', f1(nearC, 1), 'us inside a guyed mast\'s guys');
  assert.ok(far < 20);
});

test('with the grid down and the battery flat its lights go dark; its generator brings them back', () => {
  const tw = TW.make(A, { kind: 'lattice4', x: A.map.w / 2 - 8000, y: A.map.h / 2 - 6000, h: 120, id: 'testPower', system: 'red' });
  tw.adls = false; TW.add(A, tw);
  const grid0 = S.settings.grid, seen = [];
  try {
    atNight(); A.time = 0;
    TW.state(A, 0.5); seen.push(['mains', tw.powered, tw.lit]);
    S.settings.grid = 'down';
    tw.gen = null; tw.bat.left = 0.0003; TW.state(A, 0.5); seen.push(['grid down, 1 s of battery', tw.powered, tw.lit]);
    A.time = 2; TW.state(A, 2); seen.push(['the battery flat', tw.powered, tw.lit]);
    tw.gen = { fuel: 10, run: false, down: null }; A.time = 10; TW.state(A, 0.5); seen.push(['a generator starting', tw.powered, tw.lit]);
    A.time = 30; TW.state(A, 0.5); seen.push(['its generator running', tw.powered, tw.lit]);
  } finally { if (grid0 === undefined) delete S.settings.grid; else S.settings.grid = grid0; restore(); }
  say(seen.map((q) => q[0] + ': ' + q[1] + (q[2] ? ', lit' : ', dark')).join('; '));
  assert.deepEqual(seen.map((q) => q[1] + ' ' + q[2]), ['mains true', 'battery true', 'none false', 'none false', 'generator true']);
});

test('inside the window a tower is solid to men, fenced, and its top is what a helicopter\'s pilot keeps above', () => {
  const tw = TW.make(B, { kind: 'lattice3', x: 0, y: 0, h: 60, id: 'testInside', az0: 0 });
  let spot = null;
  for (let x = 300; x < 1700 && !spot; x += 37) for (let y = 300; y < 1700 && !spot; y += 41) {
    const t = TW.make(B, { kind: 'lattice3', x, y, h: 60, id: 'testInside', az0: 0 });
    if (TW.roomFor(B, t, x, y, B.towers.filter((q) => !q.far))) spot = t;
  }
  assert.ok(spot, 'a clear site in the window');
  const zones0 = (B.zones || []).filter((z) => z.type === 'wire').length, objs0 = B.objects.length;
  TW.add(B, spot);
  const pier = B.objects.find((o) => o.towerOf === spot.id && o.fixture === 'tower pier');
  const wire = (B.zones || []).filter((z) => z.type === 'wire').length - zones0;
  const blocked = B.blocked(pier.x + 1e-4, pier.y + 1e-4, 0.3), top = B.rotorTopNear(spot.x, spot.y, 12);
  say(spot.kind, f1(spot.h, 0), 'm at', Math.round(spot.x) + ',' + Math.round(spot.y) + ':', B.objects.length - objs0, 'structures of the battle\'s own (piers, legs in', Math.ceil(spot.h / 8), 'storeys, its shelter),', wire, 'chain-link zones round a', f1(spot.fence.w, 0), 'm compound; a man at its pier blocked:', blocked + '; the tallest thing near it to a pilot', f1(top, 1), 'm');
  void tw;
  assert.ok(blocked && wire > 10 && top >= spot.h - 1);
});

test('a mast and its guys beyond the window are what a helicopter keeps above and puts down clear of, and a jet reads a mast\'s top', () => {
  const gx = -900, gy = 1000, gm = TW.make(B, { kind: 'guyed', x: gx, y: gy, h: 250, id: 'testFarMast', az0: 90 * DEG }); TW.add(B, gm);
  const g = gm.guys.find((q) => q.way === 0 && q.level === 3), mid = TW.guyAt(gm, g, 0.5), under = mid.z - CinderAir.groundAt(B, mid.x, mid.y);
  const atMast = B.rotorTopNear(gx, gy, 14), atGuy = B.rotorTopNear(mid.x, mid.y, 10), clearUnder = B.rotorClear(mid.x, mid.y, 9), far = TW.topNear(B, gx, gy + 2000, 14);
  /* a jet flying low toward it, 3 km out: the highest the pilot reads ahead, over the ground under it */
  const jet = { x: gx, y: gy + 3000, fm: { vx: 0, vy: -200 } }, ahead = CinderPasses.aheadGround(B, jet, 3500) - CinderAir.groundAt(B, gx, gy);
  say('a 250 m mast', -gx, 'm beyond the window: at its foot a pilot reads', f1(atMast, 0), 'm; over the middle of its third guy', f1(atGuy, 0), 'm (that guy', f1(under, 0), 'm up, the guys over it higher); a disc put down under it clear:', clearUnder + '; 2 km off the towers give', f1(far, 0), 'm; a jet 3 km out reads', f1(ahead, 0), 'm ahead');
  assert.ok(atMast >= 240 && atGuy > 20 && !clearUnder && far < 1 && ahead >= 240);
});

let failed = 0;
for (const [n, f] of tests) { try { f(); console.log('PASS ' + n); } catch (e) { failed++; console.log('FAIL ' + n + '\n  ' + (e && e.stack || e)); } }
console.log(failed ? failed + ' FAILED' : 'all ' + tests.length + ' passed');
process.exitCode = failed ? 1 : 0;
