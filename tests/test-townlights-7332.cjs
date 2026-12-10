/* Town lights (7.332): the light a town was missing, as lamps of the battle. Shapes and directions: a lantern's build
   decides what it sends up (a flat glass none, a bowl some, a deep bowl most, of about the same lumens); a shop's front
   room lights its own pavement and the far one through its glass while it is open, its board is lit and faces the
   street, and both go out by its hours; the Green Bean is in the town and has its name in each tongue, and the boards'
   font has every letter the names use; a yard's flood stands in the open and not over a street front, and a drawn lamp
   post is a lamp on the network; a dipped beam lights no road past its cut-off and sends a few hundredths up, and an
   army's lorry drives dark; a far town is the battle's own town of its class, by the hour.
   node tests/test-townlights-7332.cjs */
'use strict';
const path = require('node:path'), fs = require('node:fs'), assert = require('node:assert/strict');
const GAME = process.env.TREE || path.join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const quiet = console.log; console.log = () => {}; console.info = () => {};
for (const [, f] of fs.readFileSync(path.join(GAME, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)) {
  if (f === 'portraits.js') break;
  require(path.join(GAME, f));
}
require(path.join(GAME, 'atlas-place.js'));
require(path.join(GAME, 'box-geom.js'));   // the boards' font
console.log = quiet;
const tests = []; const test = (n, f) => tests.push([n, f]);
const say = (...a) => console.log('     ' + a.join(' '));
const S = CinderSim.Simulation, SG = CinderSkyGlow, T = CinderAtlasTime, TR = S.traffic, PW = S.powerModel, RAD = Math.PI / 180;
const f1 = (x) => (+x).toFixed(1), sum = (a) => Array.from(a).reduce((x, y) => x + y, 0);

/* a lamp's lumens, all of them and those over its level, by its own law over the sphere */
function sphere(cd, dEl, dAz, azHalf) {
  let all = 0, up = 0;
  for (let e = -90 + dEl / 2; e < 90; e += dEl) {
    const ce = Math.cos(e * RAD), se = Math.sin(e * RAD), w = ce * dEl * RAD * dAz * RAD;
    for (let a = -azHalf + dAz / 2; a < azHalf; a += dAz) { const I = cd(ce * Math.cos(a * RAD), ce * Math.sin(a * RAD), se) * w; all += I; if (e > 0) up += I; }
  }
  return { all, up };
}

/* the grown town's Main Street at ten to six on a December evening: the shops are open */
let town = null;
function theTown() {
  if (town) return town;
  const keep = S.settings, obj = S.townRaiseModel.obj, kn = obj.none, ks = obj.skirmish;
  obj.none = obj.skirmish = { find: 'nothing-so-the-core', fx: 0.5 };
  S.settings = { mode: 'skirmish', scenario: 'none', mapSize: 900, squads: 2, environment: 'temperate', timeOfDay: 'night', weather: 'CLEAR', lighting: 'natural', fires: 'off', drones: 0,
    armour: 'none', transport: 'none', fireSupport: 'none', aiProfile: 'tactical', districtStyle: 'GROWN', power: 2, grid: 'intact' };
  S.settings.atlas = S.atlasPlace.record({ lat: 39.08, lon: -84.21, name: 'the County', elev: 250, land: 'county', zone: -5 }, T.t(2028, 12, 15, 22, 50), null, 'placed');
  town = new S(19); town.step(1 / 30);
  S.settings = keep; obj.none = kn; obj.skirmish = ks;
  return town;
}

test('a lantern\'s build decides what it sends up: a flat glass none, a bowl some, a deep bowl most', () => {
  const of = (lan) => sphere((x, y, z) => S.lampCandela({ kind: 'street', I: 2000, lan, ox: 1, oy: 0 }, x, y, z), 1, 2, 180);
  const flat = of(null), bowl = of('bowl'), deep = of('deep');
  say('lumens, and the share over the level: flat', Math.round(flat.all), f1(100 * flat.up / flat.all) + '% | bowl', Math.round(bowl.all), f1(100 * bowl.up / bowl.all) + '% | deep', Math.round(deep.all), f1(100 * deep.up / deep.all) + '%');
  assert.ok(flat.up === 0, 'a level cut-off sends nothing over its level');
  assert.ok(bowl.up > 0 && deep.up / deep.all > bowl.up / bowl.all, 'the deeper the bowl the more goes up');
  assert.ok(deep.up / deep.all < 0.25, 'and most of it still goes down');
  for (const o of [bowl, deep]) assert.ok(o.all > flat.all * 0.8 && o.all < flat.all * 1.25, 'the same lamp behind each glass: ' + Math.round(o.all));
  /* and in the town's streets the sky's sum finds it: the flat lanterns send none up, the others do */
  const s = theTown(), by = {};
  for (const l of s.power.lights) { if (l.kind !== 'street' || !l.lit) continue; const o = SG.lampOut(s, l); if (!o) continue; const k = l.lan || 'flat', B = by[k] || (by[k] = { n: 0, up: 0 }); B.n++; B.up += sum(o.up); }
  say('lit street lamps of the town, lumens up clear of the roofs for each: flat', by.flat.n, 'x', f1(by.flat.up / by.flat.n), '| bowl', by.bowl.n, 'x', f1(by.bowl.up / by.bowl.n), '| deep', by.deep.n, 'x', f1(by.deep.up / by.deep.n));
  assert.ok(by.flat.up === 0 && by.bowl.up > 0 && by.deep.up / by.deep.n > by.bowl.up / by.bowl.n);
});

test('a shop lights its pavement and the far one through its glass while it is open; its board is lit, faces the street, and goes out by its hours', () => {
  const s = theTown(), Pw = s.power, b = s.buildings.find((q) => q.brand && q.brand.house === 'greenbean');
  assert.ok(b, 'the town has its Green Bean');
  const fx = b.front === 'e' ? 1 : b.front === 'w' ? -1 : 0, fy = b.front === 's' ? 1 : b.front === 'n' ? -1 : 0;
  const half = fx ? b.w / 2 : b.d / 2, near = { x: b.x + fx * (half + 1.5), y: b.y + fy * (half + 1.5) }, far = { x: b.x + fx * (half + 26.5), y: b.y + fy * (half + 26.5) };
  const sign = Pw.lights[b.brand.rec.lamp], wins = (b.windows || []).filter((w) => w.display);
  assert.ok(sign && sign.kind === 'sign' && sign.lit, 'its board is lit');
  assert.ok(Math.cos(sign.yaw) * fx + Math.sin(sign.yaw) * fy > 0.99, 'and looks at the street');
  assert.ok(wins.length >= 1 && wins.every((w) => w.sill < 0.7 && w.head > 2.2), 'its front is display windows: ' + wins.length);
  const open = [s.staticLux(near), s.staticLux(far)];
  const shut = s.shopsAt(3 * 3600 + 1800), night = [s.staticLux(near), s.staticLux(far)], dark = !sign.lit;
  const back = s.shopsAt(17 * 3600 + 3000), again = [s.staticLux(near), s.staticLux(far)];
  say(b.brand.text + ': lux on its own pavement', f1(open[0]), 'open,', f1(night[0]), 'at half past three | on the far pavement', f1(open[1]), 'and', f1(night[1]), '|', shut, 'rooms and boards changed at the closing,', back, 'at the opening');
  assert.ok(shut > 0 && back > 0 && dark && sign.lit, 'the hours put the board out and light it again');
  assert.ok(open[0] > night[0] * 1.5 && open[0] > 20, 'the open shop lights its pavement');
  assert.ok(open[1] > night[1] * 1.2, 'and the far pavement, through the glass');
  assert.ok(Math.abs(again[0] - open[0]) < 0.02 * open[0], 'the same shop the next evening');
});

test('the Green Bean has its name in each tongue, and the boards\' font has every letter the names use', () => {
  const s = theTown(), boards = (s.dressing || []).filter((r) => r.k === 'sign' && 'lamp' in r);
  say('the town\'s land:', S.brandLand(s), '|', boards.length, 'boards |', S.brandHouse('greenbean', 'en'), '|', S.brandHouse('greenbean', 'ru'), '|', S.brandHouse('greenbean', 'nl'), '|', S.brandHouse('greenbean', 'da'));
  assert.equal(S.brandHouse('greenbean', 'en'), 'GREEN BEAN');
  assert.ok(S.brandHouse('greenbean', 'ru') !== 'GREEN BEAN' && S.brandHouse('greenbean', 'nl') !== S.brandHouse('greenbean', 'da'), 'each land in its own words');
  assert.ok(boards.length >= 20, 'a main street of boards');
  const FONT = CinderBoxGeom.FONT, missing = new Set();
  for (const h of S.brandHouses) for (const n of typeof h.name === 'string' ? [h.name] : Object.values(h.name)) for (const ch of String(n).toUpperCase()) if (!FONT[ch]) missing.add(ch);
  for (const q of s.buildings) if (q.brand && q.brand.text) for (const ch of q.brand.text.toUpperCase()) if (!FONT[ch]) missing.add(ch);
  assert.ok(missing.size === 0, 'letters with no glyph: ' + [...missing].join(' '));
});

test('a yard\'s flood stands in the open and not over a street front; a drawn lamp post is a lamp on the network', () => {
  const s = theTown(), fl = s.power.lights.filter((l) => l.kind === 'flood');
  let inside = 0, front = 0;
  for (const l of fl) {
    if (s.buildingAt(l.x, l.y)) inside++;
    const b = s.buildings[l.building], f = b && b.front, fx = f === 'e' ? 1 : f === 'w' ? -1 : 0, fy = f === 's' ? 1 : f === 'n' ? -1 : 0;
    if (b && Math.cos(l.yaw) * fx + Math.sin(l.yaw) * fy > 0.9) { let road = false; for (let d = 2; d <= 10; d += 2) road = road || s.onRoad(l.x + fx * d, l.y + fy * d); if (road) front++; }
  }
  say('the town\'s yard floods:', fl.length, '| standing in a building', inside, '| over a street front', front);
  assert.ok(fl.length >= 8 && inside === 0 && front === 0);
  /* the harbour's drawn posts: road lanterns and quay work lights */
  const keep = S.settings;
  S.settings = JSON.parse(JSON.stringify(S.pristanSettings({ mission: 'barge', trade: 'seal', seed: 7, hour: 23 })));
  const p = new S(7); p.step(1 / 30); S.settings = keep;
  const posts = (p.dressing || []).filter((r) => r.k === 'lamp' && (r.v | 0) <= 1), yard = p.power.lights.filter((l) => l.yard), lit = yard.filter((l) => l.lit);
  const w = lit.find((l) => !l.lan), under = w ? p.staticLux({ x: w.x, y: w.y }) : 0;
  say('the harbour:', posts.length, 'drawn posts,', yard.length, 'lamps of the battle on them,', lit.length, 'lit | under a quay work light', f1(under), 'lux');
  assert.ok(posts.length >= 30 && yard.length >= posts.length * 0.8, 'the posts are lamps');
  assert.ok(lit.length >= yard.length * 0.5 && lit.length < yard.length, 'on the network, with its wear');
  assert.ok(yard.every((l) => p.power.nodes[l.node]), 'each on a node of it');
  assert.ok(under > 20, 'and light their ground');
});

test('a dipped beam lights no road past its cut-off and sends a few hundredths up; an army\'s lorry drives dark', () => {
  const L = TR.model.lamps, I0 = L.car, z = L.z, cut = z / L.dip;
  const road = (d) => { const r = Math.hypot(d, z); return TR.beamCd(I0, 1, 0, d / r, 0, -z / r) / (d * d + 1); };
  const cone = (d) => I0 / (d * d + 1);
  const o = sphere((x, y, zz) => TR.beamCd(I0, 1, 0, x, y, zz), 0.1, 1, 24);
  say('the edge meets the road at', f1(cut), 'm | lux on the road at 30 m', f1(road(30)), '(the old cone', f1(cone(30)) + '), at 60 m', f1(road(60)), '(' + f1(cone(60)) + '), at 80 m', road(80).toFixed(2), '(' + f1(cone(80)) + ') | the pair', Math.round(o.all), 'lm,', f1(100 * o.up / o.all) + '% over the level');
  assert.ok(Math.abs(cut - 68) < 1, 'the cut-off by its own aim');
  assert.ok(road(30) > 15 && road(60) > 5, 'the road under the edge is lit');
  assert.ok(road(80) < road(60) / 20 && road(80) < cone(80) / 10, 'and past the edge it is not');
  assert.ok(road(5) < cone(5) / 2, 'nor is the road at the machine\'s own nose as the cone had it');
  assert.ok(o.up / o.all > 0.01 && o.up / o.all < 0.06, 'a few hundredths go up');
  assert.ok(o.all > 800 && o.all < 2400, 'a real pair\'s light on the road: ' + Math.round(o.all));
  const on = TR.lampsOn;
  assert.ok(on({ civilian: true, hp: 10, crew: [1] }) && !on({ civilian: true, hp: 10, crew: [] }), 'a civilian\'s car with someone aboard');
  assert.ok(on({ police: { parked: false }, hp: 10, occupants: [1] }) && !on({ police: { parked: true }, hp: 10, occupants: [1] }), 'a patrol car while it is driven');
  assert.ok(!on({ hp: 10, crew: [1, 2] }) && !on({ civilian: true, hp: 0, crew: [1] }) && !on({ civilian: true, destroyed: true, hp: 10, crew: [1] }), 'an army\'s lorry drives dark, and a wreck has no lamps');
});

test('a far town is the battle\'s own town of its class, by the hour', () => {
  const TL = globalThis.CinderTownLight;
  assert.ok(TL && TL.classes && TL.classes.length === 3 && TL.bands === SG.bands, 'the census is loaded');
  for (const c of TL.classes) {
    assert.ok(c.down.length === 24 && c.up.length === 24 && c.up.every((u) => u.length === SG.bands), c.name + ': every hour, every band');
    assert.ok(c.perLamp > 1 && c.perLamp < 20 && c.lamps > 50 && c.lamps < 1000 && c.down.every((d) => d > 2000 && d < 8000), c.name + ': a street lamp\'s worth');
  }
  const eve = SG.townLight(25000, 19.5 * 3600), small = SG.townLight(25000, 3.5 * 3600), village = SG.townLight(3000, 19.5 * 3600), city = SG.townLight(200000, 19.5 * 3600);
  SG.model.census = false; const flat = SG.townLight(25000, 19.5 * 3600); SG.model.census = true;
  const head = (t) => sum(t.up) / t.perLamp;
  say('a town of 25,000, lumens up a head: by the census', f1(head(eve)), 'in the evening,', f1(head(small)), 'in the small hours | by the flat figures', f1(head(flat)), '| up a lamp: village', Math.round(sum(village.up)), 'town', Math.round(sum(eve.up)), 'city', Math.round(sum(city.up)));
  assert.ok(eve.census && !flat.census && eve.cls === 1 && village.cls === 0 && city.cls === 2);
  assert.ok(head(eve) > 3 * head(flat), 'the streets as built send more up a head than the flat figures did');
  assert.ok(sum(eve.up) > sum(small.up) && eve.down > small.down, 'the shops are lit in the evening and not in the small hours');
  assert.ok(sum(village.up) > sum(eve.up) && sum(eve.up) > sum(city.up), 'a village keeps its old lanterns longest');
  /* and the town a far watcher sees is made of it */
  const src = SG.townSrc(eve, 1000, [1, 1, 1], [0.1, 0.1, 0.1], 0, 0, 0, 0, 'X', 20);
  assert.ok(src.up.length === SG.bands * 3 && sum(src.up) > 0 && src.lam[0] > 0);
});

let failed = 0;
for (const [n, f] of tests) { try { f(); console.log('PASS ' + n); } catch (e) { failed++; console.log('FAIL ' + n + '\n  ' + (e && e.stack || e)); } }
console.log(failed ? failed + ' FAILED' : 'all ' + tests.length + ' passed');
process.exitCode = failed ? 1 : 0;
