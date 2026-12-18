/* Cold steel 7.392: a blade is drawn as one, goes in as deep as the battle says and leaves its mark where it went in, and
   the blows meet a body where it is. Shape and direction, a few seconds:
   - a knife and a sword are laid as flat steel narrowing to a point, not a round bar
   - bent and down on his heels a man reaches one lying: a sword's point further than a knife's; nothing above his hips
   - a knife fight's first stab that went in keeps where it went in: the slit drawn on his skin as long as the blade is
     wide at that depth, and the striker's blade wet as far as it went in, drawn so
   - a walker going over is met where its body is: its head's box round its drawn head all the way down, where the boxes
     laid without its body were a third of a metre and more away
   node tests/test-coldsteel-7392.cjs */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert = require('node:assert/strict'), fs = require('node:fs'), path = require('node:path');
for (const [, f] of fs.readFileSync(path.join(GAME, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require(path.join(GAME, f)); }
require(path.join(GAME, 'portraits.js')); require(path.join(GAME, 'melee-figure.js'));
const S = CinderSim.Simulation, P = S.prototype, FIG = globalThis.CinderMeleeFigure, J = FIG.J;
const tests = []; const test = (n, f) => tests.push([n, f]);
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const cm = x => (x * 100).toFixed(1) + ' cm';

/* a duel in the yard: two trained men with combat knives */
function duel(seed) {
 const F = (side, body, skill, weapon, nerve) => ({ side, body, skill, weapon, nerve });
 S.settings = { mode: 'skirmish', scenario: 'duel', duelArms: 'yard', mapSize: 120, environment: 'summer',
  duelYard: { slow: 1, arena: 'mat', a: F('army', 'average', 'trained', 'combatknife', 'steady'), b: F('army', 'average', 'trained', 'combatknife', 'steady') } };
 const s = new S(seed); s.setAutoplay(true); return s;
}
/* what the figure's drawing lays, caught: faces (their corners, colour and finish), bars, and the marks on skin (a face laid
   with its own normal) */
function kit() {
 const k = { faces: [], bars: [], marks: [], col: c => c, shade: c => c, mat: (id, u, v, f) => id + ':' + f, SEG_ROUND: 1, SEG_SHADED: 4, DISC_SHADED: 2,
  disc() {}, groundDecal() {}, tri(a, b, c, col, m) { k.faces.push([[a, b, c], m]); },
  quad(a, b, c, d, col, m, n) { k.faces.push([[a, b, c, d], m]); if (n) k.marks.push([a, b, c, d]); },
  seg(ax, ay, az, bx, by, bz) { k.bars.push([[ax, ay, az], [bx, by, bz]]); } };
 k.MAT_CLOTH = 0; return k;
}
const gh = s => (x, y) => typeof s.heightAt === 'function' ? s.heightAt(x, y) || 0 : 0;
function drawn(s, v, fig) {
 const K = kit(), O = FIG.pose(fig, v, 1, { x: v.x, y: v.y, g: gh(s)(v.x, v.y), f: v.angle || 0, t: s.time, ground: gh(s) });
 FIG.draw(null, fig, O, { api: K, u: v, t: s.time }); return { K, O };
}
/* how far a point is from his skin as drawn: each part from its joint to the next (a ball at the end of the last) */
function offSkin(fig, O, p) {
 let best = 1e9;
 for (const g of fig.segs) {
  const a = J[g.from] * 3, A = [O[a], O[a + 1], O[a + 2]]; let C = A;
  if (g.to) { const b = J[g.to] * 3, d = [O[b] - A[0], O[b + 1] - A[1], O[b + 2] - A[2]], n2 = d[0] * d[0] + d[1] * d[1] + d[2] * d[2];
   const k = n2 > 1e-9 ? Math.max(0, Math.min(1, ((p[0] - A[0]) * d[0] + (p[1] - A[1]) * d[1] + (p[2] - A[2]) * d[2]) / n2)) : 0; C = [A[0] + d[0] * k, A[1] + d[1] * k, A[2] + d[2] * k]; }
  best = Math.min(best, Math.abs(dist(p, C) - g.r));
 }
 return best;
}
const lyingOf = v => v.posture === 'prone' || !!((v.bal || v.mbal) && ['down', 'falling'].includes((v.bal || v.mbal).mode));

test('A knife and a sword are laid as flat steel narrowing to a point, not a round bar', () => {
 let reach = 0;
 for (const key of ['combatknife', 'armingsword']) {
  /* held level along +x from the hand at the origin, its edge down: its width is up and down, its thickness across */
  const K = kit(); FIG.drawObjectAt(K, key, [0, 0, 1], [.3, 0, 1], [0, 0, -1]);
  const pts = K.faces.flatMap(f => f[0]), far = Math.max(...pts.map(p => p[0]));
  const steel = pts.filter(p => p[0] > .25 * far);
  assert(steel.length > 12, key + ': nothing laid past the hilt');
  const at = (a, b) => { const q = steel.filter(p => p[0] >= a && p[0] <= b); if (!q.length) return null;
   return { w: Math.max(...q.map(p => p[2])) - Math.min(...q.map(p => p[2])), t: Math.max(...q.map(p => p[1])) - Math.min(...q.map(p => p[1])) }; };
  let wide = null;
  for (let x = .25 * far; x < .9 * far; x += .05 * far) { const r = at(x, x + .05 * far); if (r && (!wide || r.w > wide.w)) wide = r; }
  const end = at(far - .015, far);
  assert(wide && wide.w > 3 * wide.t, key + ': flat (' + cm(wide.w) + ' wide, ' + cm(wide.t) + ' thick)');
  assert(end && end.w < .5 * wide.w, key + ': narrows to its point (' + cm(end.w) + ' wide in its last 1.5 cm)');
  assert(far > reach, key + ': longer than the last');
  console.log('    ' + key + ': ' + cm(far) + ' from the hand, ' + cm(wide.w) + ' wide and ' + cm(wide.t) + ' thick, ' + cm(end.w) + ' in its last 1.5 cm');
  reach = far;
 }
});

test('Bent and down on his heels he reaches one lying: a sword\'s point further than a knife\'s; nothing above his hips', () => {
 const s = duel(2), u = s.units.find(x => !x.zombie);
 for (let i = 0; i < 10; i++) s.step(1 / 60);
 const k = s.bodyLowReach(u, 'combatknife', 'thrust', .15), w = s.bodyLowReach(u, 'armingsword', 'thrust', .15);
 assert(k > 0, 'a knife reaches a body 15 cm up: ' + k);
 assert(w > k + .3, 'a sword\'s point further: ' + cm(w) + ' against ' + cm(k));
 assert.equal(s.bodyLowReach(u, 'combatknife', 'thrust', 1.4), null, 'nothing above his hips is low');
 console.log('    to a body 15 cm up: a knife from ' + cm(k) + ' before his feet, an arming sword from ' + cm(w));
});

test('A knife fight\'s first stab that went in keeps where it went in: its slit on his skin, the blade wet as far', () => {
 const s = duel(2); let got = null;
 s.meleeWoundMan = function (u, res, by, key) {
  const n0 = u.wounds ? u.wounds.length : 0, r = P.meleeWoundMan.apply(this, arguments);
  if (!got && res && res.mech === 'stab' && u.wounds && u.wounds.length > n0 && u.wounds[u.wounds.length - 1].entry) got = { v: u, w: u.wounds[u.wounds.length - 1], by };
  return r;
 };
 for (let i = 0; i < 8 * 60 && !got; i++) s.step(1 / 60);
 assert(got, 'no stab went in within 8 s');
 const { v, w } = got, e = w.entry, len3 = a => Math.hypot(a[0], a[1], a[2]);
 assert(e.p.length === 3 && Math.abs(len3(e.n) - 1) < .01 && Math.abs(len3(e.line) - 1) < .01, 'where, the surface and the line');
 assert(Math.abs(e.n[0] * e.line[0] + e.n[1] * e.line[1] + e.n[2] * e.line[2]) < .02, 'the line lies in his skin');
 /* the wound drawn with it and without it: what it adds is the slit */
 const fig = FIG.build(v, s), keep = v.wounds;
 v.wounds = []; const bare = drawn(s, v, fig).K.marks.length;
 v.wounds = [w]; const { K, O } = drawn(s, v, fig); v.wounds = keep;
 const outer = K.marks.slice(bare, bare + FIG.marks.N), pts = outer.flatMap(q => q);
 assert(outer.length === FIG.marks.N, 'the slit drawn (' + outer.length + ' pieces)');
 const off = Math.max(...pts.map(p => offSkin(fig, O, p))), long = dist(outer[0][0], outer[outer.length - 1][3]);
 const want = Math.max(FIG.marks.stab.len[0], Math.min(FIG.marks.stab.len[1], FIG.bladeWide(e.k, w.depth)));
 assert(off < .01, 'on his skin: ' + cm(off) + ' off it');
 assert(Math.abs(long - want) < .003 + .05 * want, 'as long as the blade is wide ' + cm(w.depth) + ' in: ' + cm(long) + ' against ' + cm(want));
 /* the striker's steel: wet from its point as far as it went in, and drawn so */
 const by = s.units.find(x => x.id === got.by), B = by._bladeWet, ph = S.meleeObjects[B.key].phys, Lb = ph.L - ph.grip;
 /* (the wound keeps its depth to the millimetre) */
 assert(B.from === 0 && B.len >= Math.min(Lb, w.depth) - 5e-4 && B.len <= Lb + 1e-9, 'wet from its point ' + cm(B.len) + ', ' + cm(w.depth) + ' in');
 const figB = FIG.build(by, s), wet = n => drawn(s, by, figB).K.faces.filter(f => f[1] === '8:10').length - n;
 const dry = (() => { by._bladeWet = null; const n = wet(0); by._bladeWet = B; return n; })();
 assert(wet(dry) > 0, 'the wet steel drawn');
 console.log('    ' + w.part + ' stabbed ' + cm(w.depth) + ' deep at ' + s.time.toFixed(2) + ' s: a slit ' + cm(long) + ' long, ' + cm(off) + ' off his skin; the blade wet ' + cm(B.len) + ' from its point');
});

/* a quiet survival field, one man at its open middle and nobody else near (test-fleshbone-7387's) */
function field(seed) {
 S.settings = { mode: 'survival', mapSize: 180, environment: 'summer' };
 const s = new S(seed); s.setAutoplay(true); s.modeState.nextWave = 1e9; s.hordeTuning = { trickleAt: 1e9, startedAt: 0 };
 for (const u of s.units) if (!u.zombie) { u.think = 1e9; u.roe = 'hold'; u.roeOrder = 'hold'; u.path = []; }
 s.step(1 / 30);
 let O = null;
 for (let x = 20; x < 160 && !O; x += 3) for (let y = 20; y < 160 && !O; y += 3) {
  let ok = true; for (let dx = -4; dx <= 4 && ok; dx++) for (let dy = -4; dy <= 4 && ok; dy++) if (s.blocked(x + dx, y + dy, .4)) ok = false;
  if (ok) O = { x, y };
 }
 assert(O, 'no open ground');
 const men = s.units.filter(u => u.team === 0 && u.alive && !u.zombie);
 const put = (u, x, y, a) => { u.x = x; u.y = y; u.angle = a || 0; u.path = []; u.posture = 'stand'; u._vx = 0; u._vy = 0; delete u.mbal; u.downUntil = 0; if (s.menMoved) s.menMoved(u); };
 men.forEach((u, i) => put(u, O.x - 60 + i * .01, O.y - 60 + i * 1.5));
 const man = men[2]; put(man, O.x, O.y, Math.PI); man.civilian = true; man.cqcSkill = .05; man.suppression = 0; man.noFirearm = true;
 for (let i = 0; i < 20; i++) s.step(1 / 60);
 return { s, man };
}

test('A walker going over is met where its body is: its head\'s box round its drawn head all the way down', () => {
 const F = field(3), s = F.s, z = s.zRaise({ x: F.man.x - 2.2, y: F.man.y }, 'walker', 'HUNT');
 z.angle = 0; s.zBody(z);
 for (let i = 0; i < 72; i++) s.step(1 / 60);
 s.zBody(z).legs.l.cap = 0; s.zFall(z, null, 'leg');
 const fig = FIG.build(z, s);
 const head = L => { const b = L.find(x => x.region === 'brain'), a = z.angle || 0, c = Math.cos(a), sn = Math.sin(a), zc = (b.z0 + b.z1) / 2;
  return [z.x + b.f * c + b.s * sn, z.y + b.f * sn - b.s * c, gh(s)(z.x, z.y) + zc]; };
 let n = 0, most = 0, old = 0;
 for (let i = 0; i < 180; i++) {
  s.step(1 / 60);
  if (!lyingOf(z) || !s.bodyParts(z, {})) continue;
  const O = drawn(s, z, fig).O, at = [O[J.head * 3], O[J.head * 3 + 1], O[J.head * 3 + 2]];
  const now = s.mcBoxesOf(z, true);
  s.bodyParts = () => null; const was = s.mcBoxesOf(z, true); delete s.bodyParts;
  most = Math.max(most, dist(head(now), at)); old = Math.max(old, dist(head(was), at)); n++;
 }
 assert(n > 20, 'going over with its body known: ' + n + ' steps');
 assert(most < .08, 'its head\'s box round its drawn head: ' + cm(most) + ' at most');
 assert(old > .3, 'laid without its body, as before: ' + cm(old) + ' at most');
 console.log('    ' + n + ' steps going over and down: its head\'s box at most ' + cm(most) + ' from its drawn head (laid as before, ' + cm(old) + ')');
});

let failed = 0;
for (const [n, f] of tests) {
 try { f(); console.log('ok   ' + n); } catch (e) { failed++; console.log('FAIL ' + n + '\n     ' + (e && e.message || e)); }
}
console.log(failed ? failed + ' of ' + tests.length + ' failed' : 'all ' + tests.length + ' passed');
process.exit(failed ? 1 : 0);
