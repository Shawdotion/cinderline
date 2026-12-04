/* Lit inside 7.212: the page's picture of a building's inside light over a window round the buildings, not the whole map;
   each building's own ceiling and lamps. Shape and direction (seed 11):
   - the range (900 m square, over the 510 m the picture used to cover) has its house in the picture: a window round it,
     half a metre a texel, its walls on texel edges; A says room in the hall, wall at its wall, out in the street; B its
     top a tenth over its 3.4 m ceiling
   - the house is lit by its own lamps: dim against the day, bright against the night; the lane past the firing line lit
     through the open boundary by the line's lamps; the trap's end inside
   - inside is under each building's own ceiling: the range house to 3.5 m; a house with a 2.6 m one keeps 2.7 m
   - the airbase's 2.2 km map, which had no picture, has one, coarser where its buildings spread wider
   node tests/test-lit-7212.cjs   (TREE=<dir> for another tree) */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert = require('node:assert/strict'), path = require('node:path'), fs = require('node:fs');
const TREE = path.resolve(process.env.TREE || GAME);
for (const [, f] of fs.readFileSync(path.join(TREE, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require(path.join(TREE, f)); }
const S = CinderSim.Simulation;
const tests = []; const test = (n, f) => tests.push([n, f]);
function battle(settings) { S.settings = settings; const s = new S(11); if (s.setAutoplay) s.setAutoplay(true); for (let i = 0; i < 3; i++) s.step(1 / 30); return s; }
const H = () => S.firingRangeModel.house;

test('the range house is in the page\'s picture: a window round it, its walls on texel edges, room, wall and street told apart', () => {
  const s = battle(S.firingRangeSettings({})), T = s.interiorTexture(), h = H(), ym = (h.y0 + h.y1) / 2;
  assert.ok(s.map.w * s.map.h > 260000, 'a map the picture did not cover before');
  assert.ok(T && T.res === 0.5, 'half a metre a texel');
  assert.ok(T.W * T.res < 60 && T.H * T.res < 30, 'a window round the house, not the map: ' + T.W + ' x ' + T.H);
  assert.equal(((h.x0 - T.x0) / T.res) % 1, 0); assert.equal(((h.y0 - T.y0) / T.res) % 1, 0);
  const at = (x, y) => { const o = (Math.floor((y - T.y0) / T.res) * T.W + Math.floor((x - T.x0) / T.res)) * 4; return Array.from(T.data.slice(o, o + 4)); };
  const hall = at(h.x0 + 4, ym), wall = at(h.x0 + 0.15, ym), street = at(h.x0 - 1, ym);
  assert.deepEqual([hall[3], wall[3], street[3]], [255, 128, 0]);
  assert.ok(hall[0] < 40 && wall[0] < 40 && street[0] === 255, 'the hall dim by day, its wall carrying its light, the street the day');
  const top = T.zb + hall[2] / 255 * T.zs;
  assert.ok(top >= 3.5 && top < 3.6, 'its top over its own ceiling: ' + top.toFixed(2));
  console.log('  window ' + T.W + ' x ' + T.H + ' at ' + T.res + ' m from (' + T.x0 + ', ' + T.y0 + '); hall R ' + hall[0] + ' G ' + hall[1] + ', top ' + top.toFixed(2) + ' m');
});

test('lit by its own lamps, by day and by night; the lane past the line lit by the line\'s lamps; the trap\'s end inside', () => {
  const h = H(), y = h.by0 + 2.5 * h.bay;
  const day = battle(S.firingRangeSettings({})), L = (s, x) => s.luxAt({ x, y, z: 1 });
  const bench = L(day, h.line - 0.3), lane = L(day, h.line + 2), trap = L(day, h.trap.x0 + 1), out = day.luxAt({ x: 80, y: 320, z: 1 });
  assert.ok(bench > 300 && bench < out, 'the bench by its lamps, under the day: ' + bench.toFixed(0) + ' of ' + out.toFixed(0));
  assert.ok(lane > bench * 0.4, 'the lane just past the line: ' + lane.toFixed(0));
  assert.ok(trap < out / 4, 'the trap\'s end inside: ' + trap.toFixed(0));
  const night = battle(S.firingRangeSettings({ time: 'night' })), bn = L(night, h.line - 0.3);
  assert.ok(night.ambientLux() < 1 && bn > 300, 'the same lamps at night: ' + bn.toFixed(0) + ' under a sky of ' + night.ambientLux());
  console.log('  bench ' + bench.toFixed(0) + ', lane +2 m ' + lane.toFixed(0) + ', trap ' + trap.toFixed(0) + ', street ' + out.toFixed(0) + ' lux by day; bench ' + bn.toFixed(0) + ' at night');
});

test('inside is under each building\'s own ceiling: the range house to 3.5 m, a house of 2.6 m to 2.7', () => {
  const h = H(), s = battle(S.firingRangeSettings({})), x = h.line + 5, y = h.by0 + 2.5 * h.bay;
  assert.ok(s.interiorAt(x, y, 3.3) && !s.interiorAt(x, y, 3.6));
  const k = battle(S.strongholdSettings({})), b = k.buildings.find((q) => q && q.rooms && q.rooms.length && q.doors && !q.roofless), r = b.rooms[0];
  assert.equal(b.ceiling || 2.6, 2.6);
  assert.ok(k.interiorAt(r.cx, r.cy, 2.65) && !k.interiorAt(r.cx, r.cy, 2.75), 'a house\'s inside as it was');
});

test('the airbase\'s 2.2 km map, which had no picture, has one, coarser where its buildings spread wider', () => {
  const s = battle(S.liftSettings({})), T = s.interiorTexture();
  assert.ok(s.map.w * s.map.h > 260000);
  assert.ok(T && T.W <= 2048 && T.H <= 2048 && T.res > 0.5 && T.res < 1, 'a picture: ' + (T && T.W + ' x ' + T.H + ' at ' + T.res.toFixed(3) + ' m'));
  console.log('  ' + s.map.w + ' x ' + s.map.h + ' m map: ' + T.W + ' x ' + T.H + ' texels at ' + T.res.toFixed(3) + ' m, ' + (T.W * T.H * 4 / 1e6).toFixed(1) + ' MB');
});

let pass = 0;
for (const [n, f] of tests) { try { f(); pass++; console.log('PASS ' + n); } catch (e) { console.log('FAIL ' + n + '\n  ' + (e && e.message)); } }
console.log(pass + '/' + tests.length + ' passed');
process.exitCode = pass === tests.length ? 0 : 1;
setTimeout(() => process.exit(process.exitCode), 50);
