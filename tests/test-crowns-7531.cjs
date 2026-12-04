/* Crowns 7.53.1: one tree. Shape-and-direction checks, seconds, no page.
   - the battle's crown is its own shape (trees.js crownSpan): a broadleaf's a spheroid, a conifer's a cone, a bush's a
     dome, each line's leaf as a brute count of the line in 20,000 pieces finds it;
   - so a spruce seen at its middle hides half what the old cylinder did and at its foot nearly all of it, and a crown on
     a rise hides at the rise's height (sight read a crown's heights over the datum);
   - a tree that sheds its leaves carries the atlas's share of them for the day: in mid-October a broadleaf far fewer
     than in July and more than its bare branches, a conifer its needles; on a July day, or off the atlas, every crown is
     the crown it was;
   - a leaf sends on the light as the shader's own line says (gl-core.js DISC_FS, F) and as leaves turned every way do,
     summed leaf by leaf: two thirds with the sun behind the eye, the light through it looking into the sun;
   - the drawn crown is the battle's crown: its clumps carry its number, its table the battle's own numbers, the eye sees
     through it and the sun reaches into it by e^(-sigma L), and every lit thing's share of the beam is the leaf map's;
     the crowns' table and the leaf map on texture units no other pass binds (one that did drew a dusk battle black).
   node tests/test-crowns-7531.cjs */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert = require('node:assert/strict'), fs = require('node:fs'), path = require('node:path');
const base = GAME + '/';
const quiet = console.log; console.log = () => {}; console.warn = () => {};
for (const [, f] of fs.readFileSync(base + 'index.html', 'utf8').matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require(base + f); }
require(base + 'atlas-place.js');
console.log = quiet;
const S = CinderSim.Simulation, TR = S.treeModel;
const G = fs.readFileSync(base + 'gl-core.js', 'utf8'), W = fs.readFileSync(base + 'gl-world.js', 'utf8');
let n = 0; const t0 = Date.now();
function test(name, f) { f(); console.log('PASS ' + name); n++; }
/* an empty field with only what the test puts on it (as test-fieldkit-31's) */
function field(seed) {
  S.settings = { aiProfile: 'tactical', timeOfDay: 'day', weather: 'CLEAR', lighting: 'natural', environment: 'barren', squads: 2, mapSize: 180,
    armour: 'none', transport: 'none', fireSupport: 'none', mode: 'skirmish', scenario: 'none', compactLayout: '', fires: 'off', biome: 'summer' };
  const s = new S(seed);
  s.objects = []; s.buildings = []; s.zones = []; s.relief = []; s.roads = []; s.trees = []; s.foliage = [];
  for (const u of s.units) { u.alive = false; u.editorRemoved = true; }
  s._treeWorld = s.objects; s.rebuildSpatial(); return s;
}
const LEAF = { inLeaf: true, mix: [['broadleaf', 1]] };

test('A crown is its own shape: spheroid, cone and dome, as a brute count of each line finds', () => {
  let a = 12345; const rnd = () => ((a = Math.imul(a ^ (a >>> 15), 2246822519) + 1013904223 >>> 0) / 4294967296);
  const inside = (f, x, y, z) => {
    const rho = Math.hypot(x - f.x, y - f.y);
    if (f.shape === 2) return z >= f.z0 && z <= f.z1 && rho <= f.r * (f.z1 - z) / (f.z1 - f.z0);
    const dome = f.shape === 3, c = dome ? f.z1 - f.z0 : (f.z1 - f.z0) / 2, zc = dome ? f.z0 : f.z0 + c;
    return !(dome && z < f.z0) && (rho / f.r) ** 2 + ((z - zc) / c) ** 2 <= 1;
  };
  let worst = 0;
  for (let k = 0; k < 240; k++) {
    const shape = 1 + (k % 3), f = { x: 0, y: 0, r: 1 + rnd() * 3, z0: shape === 3 ? 0 : rnd() * 4, z1: 0, shape };
    f.z1 = f.z0 + (shape === 3 ? .6 + rnd() * 1.5 : 3 + rnd() * 10);
    const p = { x: (rnd() - .5) * 16, y: (rnd() - .5) * 16, z: rnd() * 16 - 2 }, q = { x: (rnd() - .5) * 16, y: (rnd() - .5) * 16, z: k % 7 === 0 ? 0 : rnd() * 16 - 2 };
    if (k % 7 === 0) q.z = p.z;
    const got = S.crownSpan(f, p.x, p.y, p.z, q.x - p.x, q.y - p.y, q.z - p.z, 0);
    let hit = 0; const N = 20000;
    for (let i = 0; i < N; i++) { const t = (i + .5) / N; if (inside(f, p.x + (q.x - p.x) * t, p.y + (q.y - p.y) * t, p.z + (q.z - p.z) * t)) hit++; }
    worst = Math.max(worst, Math.abs(got - hit / N));
  }
  assert.ok(worst < 2e-3, 'the worst line is ' + worst.toFixed(4) + ' of its length off the count');
});

test('A spruce hides half as much at its middle as the old cylinder, nearly all of it at its foot; a crown on a rise hides at the rise', () => {
  const s = field(4242);
  const pine = s.makeTree(90, 90, 'conifer', () => .5, LEAF);
  s.rebuildSpatial(); s.rebuildFoliage();
  const c = s.foliage[pine.crown], at = (z) => s.foliageAlong({ x: 30, y: 90, z }, { x: 90.01, y: 90, z }, 0);
  const mid = (c.z0 + c.z1) / 2, foot = c.z0 + .2;
  TR.shaped = false; const cylMid = at(mid), cylFoot = at(foot); TR.shaped = true;
  const coneMid = at(mid), coneFoot = at(foot);
  quiet('     a spruce (' + c.r + ' m, ' + c.z0 + ' to ' + c.z1 + ' m) to its stem at its middle: ' + cylMid.toFixed(2) + ' -> ' + coneMid.toFixed(2) + '; at its foot: ' + cylFoot.toFixed(2) + ' -> ' + coneFoot.toFixed(2));
  assert.ok(coneMid / cylMid > .35 && coneMid / cylMid < .65, 'at its middle the cone hides ' + (coneMid / cylMid).toFixed(2) + ' of what the cylinder did');
  assert.ok(coneFoot / cylFoot > .85, 'at its foot nearly all (' + (coneFoot / cylFoot).toFixed(2) + ')');
  /* the same kind of tree on ground 6 m up: its leaves are 6 m up with it */
  const r = field(4243);
  const oak = r.makeTree(90, 90, 'broadleaf', () => .5, LEAF);
  r.heightAt = () => 6; r.rebuildSpatial(); r.rebuildFoliage();
  const o = r.foliage[oak.crown], m = (o.z0 + o.z1) / 2;
  const onRise = r.foliageAlong({ x: 30, y: 90, z: 6 + m }, { x: 150, y: 90, z: 6 + m }, 0), atDatum = r.foliageAlong({ x: 30, y: 90, z: o.z0 - 1 }, { x: 150, y: 90, z: o.z0 - 1 }, 0);
  assert.ok(onRise > 1.5 * o.r * o.density, 'a level line through the crown on its rise meets its leaves (' + onRise.toFixed(2) + ')');
  assert.equal(atDatum, 0, 'and one at the height its leaves would have off the rise meets none');
});

test('The leaves are the day\'s: fewer in mid-October than in July and more than bare branches; July, or no atlas, as before', () => {
  const T = CinderAtlasTime, K = CinderSky, lat = 52.7962, lon = 27.2737;
  const make = (m, d) => {
    S.settings = { aiProfile: 'tactical', timeOfDay: 'day', weather: 'CLEAR', lighting: 'natural', environment: 'temperate', squads: 2, mapSize: 180,
      armour: 'none', transport: 'none', fireSupport: 'none', mode: 'skirmish', scenario: 'none', compactLayout: '', fires: 'off', biome: 'woodland' };
    if (m) S.settings.atlas = S.atlasPlace.record({ lat, lon, elev: K.site(lat, lon).elev, land: 'vir' }, T.t(2028, m, d, 13, 0, 0), null, 'test');
    return new S(3);
  };
  const none = make(0), july = make(7, 11), oct = make(10, 14);
  const share = oct.atlas.season.leaf, mean = (s, k) => { const v = s.trees.filter(t => t.kind === k).map(t => t.leaf); return v.reduce((a, b) => a + b, 0) / v.length; };
  quiet('     on 14 October the atlas leaves ' + share + ' of the leaves: broadleaf ' + mean(july, 'broadleaf').toFixed(3) + ' -> ' + mean(oct, 'broadleaf').toFixed(3) + ', conifer ' + mean(july, 'conifer').toFixed(3) + ' -> ' + mean(oct, 'conifer').toFixed(3));
  assert.ok(share > 0 && share < .5, 'the atlas has the leaves falling by mid-October (' + share + ')');
  assert.ok(mean(oct, 'broadleaf') < .5 * mean(july, 'broadleaf') && mean(oct, 'broadleaf') > TR.bareLeaf, 'a broadleaf carries far fewer leaves, more than its bare branches');
  assert.equal(mean(oct, 'conifer'), mean(july, 'conifer'), 'a conifer keeps its needles');
  assert.deepEqual(july.trees.map(t => t.leaf), none.trees.map(t => t.leaf), 'on a July day every crown is the crown off the atlas');
  assert.deepEqual(july.foliage.map(f => f.density), none.foliage.map(f => f.density), 'and every bush');
});

test('A leaf sends on the light as leaves turned every way do: two thirds with the sun behind, the light through it into the sun', () => {
  /* the shader's own line for F, its leaves' transmission over reflection a number t */
  const line = (G.match(/vec3 F=(\.21221\*\(\(sb-be\*cb\)\+LTR\*\(sb\+\(3\.14159265-be\)\*cb\)\));/) || [])[1];
  assert.ok(line, 'the disc shader has the leaves\' light (F)');
  const F = new Function('sb', 'be', 'cb', 'LTR', 'return ' + line + ';');
  /* leaves with normals spread evenly over the sphere, each lit by a beam along -s and seen from v. The eye meets a leaf
     with its normal n (turned toward the eye) as often as the leaf's face shows, n.v; that face sends on what falls on it
     (reflectance 1) and what comes through from the face behind (t); as a share of a face square to the beam:
     F = (1/pi) * the integral over the half sphere toward the eye of (n.v) [max(n.s, 0) + t max(-n.s, 0)] dOmega,
     summed here in even steps of n.v (mu) and of the bearing about v (dOmega = dmu dphi) */
  const mc = (beta, t) => {
    const s = [Math.sin(Math.PI - beta), 0, Math.cos(Math.PI - beta)], N = 200;
    let sum = 0;
    for (let i = 0; i < N; i++) for (let j = 0; j < 2 * N; j++) {
      const mu = (i + .5) / N, ph = Math.PI * (j + .5) / N, sn = Math.sqrt(1 - mu * mu);
      const ns = sn * Math.cos(ph) * s[0] + sn * Math.sin(ph) * s[1] + mu * s[2];
      sum += mu * (ns > 0 ? ns : -t * ns);
    }
    return sum / (N * N);
  };
  const at = (beta, t) => F(Math.sin(beta), beta, Math.cos(beta), t);
  for (const [beta, t] of [[Math.PI, .2], [Math.PI, .95], [Math.PI / 2, .95], [0, .95], [Math.PI / 3, .2]]) {
    const want = mc(beta, t), got = at(beta, t);
    assert.ok(Math.abs(got - want) < .01, 'at ' + (beta * 180 / Math.PI).toFixed(0) + ' degrees, t ' + t + ': the line gives ' + got.toFixed(3) + ', the leaves ' + want.toFixed(3));
  }
  assert.ok(Math.abs(at(Math.PI, .95) - 2 / 3) < 1e-4 && Math.abs(at(0, .95) - .95 * 2 / 3) < 1e-4, 'two thirds with the sun behind; t times two thirds looking into it');
});

test('The drawn crown is the battle\'s crown: its clumps, its table, the eye through it, the sun into it, its shade on everything', () => {
  assert.match(W, /leafClump\(t\.x\+ox,t\.y\+oy,g\+z,rc,leafCol\(t,sh\),sq,id\+i\*13,open,null,false,t\.crown\);/, 'a crown\'s clumps carry its number');
  assert.match(W, /open,B\.discStatic,true,f\.id\);/, 'and a bush\'s');
  assert.match(W, /sg=TM\.hide\*Math\.max\(0,c\.density\)/, 'the table\'s extinction is the battle\'s own (TREES.hide times the crown\'s density)');
  assert.match(W, /g=c\.g!=null\?c\.g:hAt\(c\.x,c\.y\)/, 'and the crown stands where the battle stands it');
  assert.match(G, /float Tv=exp\(-vCrownK\.y\*max\(/, 'the eye sees through it as e^(-sigma L)');
  assert.match(G, /Tb=exp\(-vCrownK\.y\*Ls\)/, 'the sun reaches into it as e^(-sigma Ls)');
  assert.match(G, /float lookShadow\(vec3 p,vec3 n\)\{return lookShadowSun\(p,n\)\*leafT\(p\);\}/, 'every lit thing\'s share of the beam is the leaf map\'s');
  assert.match(G, /gSunT=cloudSunT\(p\)\*leafT\(p\);/, 'the grass\'s too');
  assert.match(W, /if\(LEAFMAP\.on&&LIGHT\.on\|\|!inView\(x,y,t\.crownR\+2\)\)continue;/, 'and the old shadow decals give way to it in the one light (a sight\'s picture, in the old light, keeps them)');
  assert.match(W, /const depth=leafy&&!\(t\.leafShare<\.67\)\?1:h>9\?3:2;/, 'a thin crown shows its branches');
  /* any lit program reads the leaf map, the smoke's walk among them; GL refuses a draw whose program reads two kinds of
     texture from one unit, so the crowns' units are past the passes' sixteen and no other file binds them */
  const [, uL, uC] = W.match(/const UNIT_LEAF=(\d+),UNIT_CROWNS=(\d+);/) || [];
  assert.ok(+uL > 15 && +uC > 15 && uL !== uC, 'the leaf map and the crowns\' table each have a unit past the passes\' sixteen');
  const other = new RegExp('TEXTURE(0\\s*\\+\\s*)?(' + uL + '|' + uC + ')\\b|uniform1i\\([^,()]+,\\s*(' + uL + '|' + uC + ')\\)');
  for (const f of fs.readdirSync(base).filter(f => f.endsWith('.js'))) assert.doesNotMatch(fs.readFileSync(base + f, 'utf8'), other, f + ' binds a texture on a crowns\' unit');
});

console.log(n + ' of 5 passed in ' + ((Date.now() - t0) / 1000).toFixed(1) + ' s');
